import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Languages,
  Lock,
  Menu,
  PanelRightOpen,
  Plus,
  RefreshCw,
  Search,
  Send,
  X,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import type {
  ActiveView,
  AgeTier,
  CharacterCategory,
  CharacterMood,
  CharacterProfile,
  ChatMessage,
  ConversationRecord,
  MessageNuance,
  NarrativeStyle,
  ReadingScale,
  ReplyLanguageMode,
  SupportedLanguage,
} from './types/novera';
import { createInitialConversations, DEFAULT_CHARACTERS } from './data/characters';
import {
  detectTextLanguage,
  formatMessageTime,
  getDirectionForLanguage,
  getLanguageMeta,
  isSupportedLanguage,
  SUPPORTED_LANGUAGES,
} from './lib/languageDetect';
import { UI_TRANSLATIONS } from './i18n/translations';
import {
  AGE_MODE_LABELS,
  EXTRA_LABELS,
  getCategoryLabel,
  getMoodLabel,
  getUniverseLabel,
  SCENARIO_UI_LABELS,
  STUDIO_UPGRADE_LABELS,
} from './lib/extraLabels';
import {
  auth,
  completeGoogleRedirectSignIn,
  signInWithGoogle,
  signOutAccount,
  testConnection,
  type FirebaseUser,
} from './lib/firebase';
import {
  clearConversationMessagesInCloud,
  deleteCharacterFromCloud,
  loadCloudCharacters,
  loadUserConversationsFromCloud,
  saveCharacterToCloud,
  saveConversationMetaToCloud,
  saveMessageToCloud,
  saveUserPrefsToCloud,
  syncUserAccountOnSignIn,
} from './lib/cloudStore';
import { Header } from './components/Header';
import { CharacterAvatar } from './components/CharacterAvatar';
import { RichMessageText } from './components/RichMessageText';
import { ContextDrawer, SWITCH_TEST_LINES } from './components/ContextDrawer';
import { CharactersView } from './components/CharactersView';
import { LanguagesView } from './components/LanguagesView';
import { CreateCharacterModal } from './components/CreateCharacterModal';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEY = 'novera_chai_studio_v3';

interface PersistedState {
  uiLanguage: SupportedLanguage;
  activeCharacterId: string;
  readingScale: ReadingScale;
  ageTier?: AgeTier;
  chatBackdropEnabled?: boolean;
  customCharacters: CharacterProfile[];
  characterOverrides?: Record<string, Partial<CharacterProfile>>;
  conversations: Record<string, ConversationRecord>;
}

interface SwipeAlternative {
  content: string;
  language: SupportedLanguage;
  mood?: CharacterMood;
}

const SIDEBAR_FILTERS: Array<'all' | CharacterCategory> = [
  'all',
  'cold',
  'fiery',
  'chaotic',
  'calm',
  'teasing',
];

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const uiLanguage = isSupportedLanguage(parsed.uiLanguage) ? parsed.uiLanguage : 'ar';
    const customCharacters = Array.isArray(parsed.customCharacters)
      ? parsed.customCharacters
      : [];
    const allChars = [...DEFAULT_CHARACTERS, ...customCharacters];
    const defaults = createInitialConversations(allChars, uiLanguage);
    const mergedConvs: Record<string, ConversationRecord> = { ...defaults };

    if (parsed.conversations && typeof parsed.conversations === 'object') {
      for (const [key, conv] of Object.entries(parsed.conversations)) {
        if (conv && Array.isArray(conv.messages)) {
          mergedConvs[key] = {
            ...defaults[key],
            ...conv,
            narrativeStyle: conv.narrativeStyle ?? 'story',
            replyLanguageMode: conv.replyLanguageMode ?? 'auto',
          };
        }
      }
    }

    const activeCharacterId =
      typeof parsed.activeCharacterId === 'string' &&
      allChars.some((c) => c.id === parsed.activeCharacterId)
        ? parsed.activeCharacterId
        : 'dohyun';

    const readingScale: ReadingScale =
      parsed.readingScale === 'sm' || parsed.readingScale === 'lg'
        ? parsed.readingScale
        : 'md';

    const ageTier: AgeTier = parsed.ageTier === 'adult18' ? 'adult18' : 'standard';

    return {
      uiLanguage,
      activeCharacterId,
      readingScale,
      ageTier,
      chatBackdropEnabled:
        typeof parsed.chatBackdropEnabled === 'boolean' ? parsed.chatBackdropEnabled : true,
      customCharacters,
      characterOverrides:
        parsed.characterOverrides && typeof parsed.characterOverrides === 'object'
          ? parsed.characterOverrides
          : {},
      conversations: mergedConvs,
    };
  } catch {
    return {
      uiLanguage: 'ar',
      activeCharacterId: 'kieran',
      readingScale: 'md',
      ageTier: 'standard',
      chatBackdropEnabled: true,
      customCharacters: [],
      characterOverrides: {},
      conversations: createInitialConversations(DEFAULT_CHARACTERS, 'ar'),
    };
  }
}

export default function App() {
  const [initialState] = useState<PersistedState>(() => loadPersistedState());
  const [uiLanguage, setUiLanguage] = useState<SupportedLanguage>(initialState.uiLanguage);
  const [activeView, setActiveView] = useState<ActiveView>('studio');
  const [customCharacters, setCustomCharacters] = useState<CharacterProfile[]>(
    initialState.customCharacters
  );
  const [conversations, setConversations] = useState<Record<string, ConversationRecord>>(
    initialState.conversations
  );
  const [activeCharacterId, setActiveCharacterId] = useState<string>(
    initialState.activeCharacterId
  );
  const [readingScale, setReadingScale] = useState<ReadingScale>(initialState.readingScale);
  const [ageTier, setAgeTier] = useState<AgeTier>(initialState.ageTier ?? 'standard');
  const [chatBackdropEnabled, setChatBackdropEnabled] = useState<boolean>(
    initialState.chatBackdropEnabled ?? true
  );
  const [characterOverrides, setCharacterOverrides] = useState<
    Record<string, Partial<CharacterProfile>>
  >(initialState.characterOverrides ?? {});
  const [cloudCharacters, setCloudCharacters] = useState<CharacterProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [isSummarizingMemory, setIsSummarizingMemory] = useState(false);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const [sidebarFilter, setSidebarFilter] = useState<'all' | CharacterCategory>('all');
  const [sidebarQuery, setSidebarQuery] = useState('');

  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  // Chai-style swipe/reroll history per assistant message ID
  const [swipeHistory, setSwipeHistory] = useState<Record<string, SwipeAlternative[]>>({});
  const [swipeIndex, setSwipeIndex] = useState<Record<string, number>>({});

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<CharacterProfile | null>(null);
  const [showContextDesktop, setShowContextDesktop] = useState(true);
  const [showSidebarMobile, setShowSidebarMobile] = useState(false);
  const [showContextMobile, setShowContextMobile] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openMeaningIds, setOpenMeaningIds] = useState<Record<string, boolean>>({});
  const [loadingMeaningIds, setLoadingMeaningIds] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const allCharacters = useMemo(() => {
    const mergedMap = new Map<string, CharacterProfile>();
    for (const c of DEFAULT_CHARACTERS) {
      const ov = characterOverrides[c.id];
      mergedMap.set(c.id, ov ? { ...c, ...ov } : c);
    }
    for (const c of customCharacters) {
      mergedMap.set(c.id, c);
    }
    for (const c of cloudCharacters) {
      if (!mergedMap.has(c.id)) {
        mergedMap.set(c.id, c);
      } else {
        const local = mergedMap.get(c.id)!;
        mergedMap.set(c.id, {
          ...c,
          avatarUrl: c.avatarUrl || local.avatarUrl,
        });
      }
    }
    return Array.from(mergedMap.values());
  }, [customCharacters, cloudCharacters, characterOverrides]);

  const filteredSidebarCharacters = useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    return allCharacters.filter((c) => {
      if (sidebarFilter !== 'all' && c.category !== sidebarFilter) return false;
      if (!q) return true;
      const vis = c.visibility ?? 'public';
      const haystack = [
        c.name,
        ...Object.values(c.origin),
        ...Object.values(c.role),
        ...Object.values(c.scenario),
        ...Object.values(c.personality),
        getUniverseLabel(c.universe, uiLanguage),
        getUniverseLabel(c.universe, 'en'),
        getUniverseLabel(c.universe, 'ar'),
        getCategoryLabel(c.category, uiLanguage),
        getCategoryLabel(c.category, 'en'),
        getCategoryLabel(c.category, 'ar'),
        vis,
        vis === 'private' ? 'خاصة' : 'عامة',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allCharacters, sidebarFilter, sidebarQuery, uiLanguage]);

  const activeCharacter = useMemo(
    () => allCharacters.find((c) => c.id === activeCharacterId) ?? allCharacters[0],
    [allCharacters, activeCharacterId]
  );

  const activeConversation: ConversationRecord = useMemo(() => {
    return (
      conversations[activeCharacter.id] ?? {
        id: `conv_${activeCharacter.id}`,
        characterId: activeCharacter.id,
        replyLanguageMode: 'auto',
        narrativeStyle: 'story',
        lastDetectedLanguage: uiLanguage,
        currentMood: 'calm',
        memoryNotes: '',
        userPersona: '',
        messages: [],
        updatedAt: new Date().toISOString(),
      }
    );
  }, [conversations, activeCharacter.id, uiLanguage]);

  const t = UI_TRANSLATIONS[uiLanguage];
  const extra = EXTRA_LABELS[uiLanguage];
  const u = STUDIO_UPGRADE_LABELS[uiLanguage];
  const uiMeta = getLanguageMeta(uiLanguage);

  useEffect(() => {
    document.documentElement.lang = uiLanguage;
    document.documentElement.dir = uiMeta.dir;
  }, [uiLanguage, uiMeta.dir]);

  // Startup Firestore connection check & Google Auth readiness gate
  useEffect(() => {
    testConnection();
    completeGoogleRedirectSignIn();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthReady(true);

      if (!user) {
        setCloudCharacters([]);
        return;
      }

      try {
        const mergedPrefs = await syncUserAccountOnSignIn(user, {
          uiLanguage,
          readingScale,
          ageTier,
          chatBackdropEnabled,
        });
        if (mergedPrefs.uiLanguage && isSupportedLanguage(mergedPrefs.uiLanguage)) {
          setUiLanguage(mergedPrefs.uiLanguage);
        }
        if (
          mergedPrefs.readingScale === 'sm' ||
          mergedPrefs.readingScale === 'md' ||
          mergedPrefs.readingScale === 'lg'
        ) {
          setReadingScale(mergedPrefs.readingScale);
        }
        if (mergedPrefs.ageTier === 'adult18' || mergedPrefs.ageTier === 'standard') {
          setAgeTier(mergedPrefs.ageTier);
        }
        if (typeof mergedPrefs.chatBackdropEnabled === 'boolean') {
          setChatBackdropEnabled(mergedPrefs.chatBackdropEnabled);
        }

        const [charsFromCloud, convsFromCloud] = await Promise.all([
          loadCloudCharacters(user.uid, uiLanguage),
          loadUserConversationsFromCloud(user.uid),
        ]);

        setCloudCharacters(charsFromCloud.map((x) => x.profile));

        if (Object.keys(convsFromCloud).length > 0) {
          setConversations((prev) => {
            const next = { ...prev };
            for (const [charId, cloudConv] of Object.entries(convsFromCloud)) {
              if (cloudConv.messages.length > 0 || cloudConv.memoryNotes || cloudConv.userPersona) {
                next[charId] = {
                  ...prev[charId],
                  ...cloudConv,
                  messages:
                    cloudConv.messages.length > 0
                      ? cloudConv.messages
                      : prev[charId]?.messages ?? [],
                };
              }
            }
            return next;
          });
        }
      } catch (err) {
        console.error('NOVERA cloud sync error:', err);
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load public characters even for guests once auth is ready
  useEffect(() => {
    if (!authReady || currentUser) return;
    loadCloudCharacters(null, uiLanguage)
      .then((list) => setCloudCharacters(list.map((x) => x.profile)))
      .catch(() => {});
  }, [authReady, currentUser, uiLanguage]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        uiLanguage,
        activeCharacterId,
        readingScale,
        ageTier,
        chatBackdropEnabled,
        customCharacters,
        characterOverrides,
        conversations,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues quietly
    }
  }, [
    uiLanguage,
    activeCharacterId,
    readingScale,
    ageTier,
    chatBackdropEnabled,
    customCharacters,
    characterOverrides,
    conversations,
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation.messages.length, isSending, activeCharacter.id]);

  const liveDetection = useMemo(() => {
    if (!draft.trim()) {
      return null;
    }
    return detectTextLanguage(draft, activeConversation.lastDetectedLanguage);
  }, [draft, activeConversation.lastDetectedLanguage]);

  const inputDir = liveDetection?.dir ?? uiMeta.dir;
  const inputScript = liveDetection?.code ?? uiLanguage;

  const lastAssistantMessage = useMemo(() => {
    for (let i = activeConversation.messages.length - 1; i >= 0; i--) {
      if (activeConversation.messages[i].role === 'assistant') {
        return activeConversation.messages[i];
      }
    }
    return null;
  }, [activeConversation.messages]);

  function selectCharacter(charId: string) {
    setActiveCharacterId(charId);
    setActiveView('studio');
    setErrorMessage(null);
    setLastFailedPrompt(null);
    setShowSidebarMobile(false);
  }

  function updateConversation(
    characterId: string,
    updater: (prev: ConversationRecord) => ConversationRecord
  ) {
    setConversations((prev) => {
      const existing = prev[characterId] ?? {
        id: `conv_${characterId}`,
        characterId,
        replyLanguageMode: 'auto' as ReplyLanguageMode,
        narrativeStyle: 'story' as NarrativeStyle,
        lastDetectedLanguage: uiLanguage,
        currentMood: 'calm' as CharacterMood,
        memoryNotes: '',
        messages: [],
        updatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        [characterId]: updater(existing),
      };
    });
  }

  async function handleGoogleSignIn() {
    setAuthLoading(true);
    setErrorMessage(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.errorGeneric;
      setErrorMessage(msg);
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleGoogleSignOut() {
    try {
      await signOutAccount();
    } catch {
      // ignore quietly
    }
  }

  function handleChangeUiLanguage(nextLang: SupportedLanguage) {
    setUiLanguage(nextLang);
    if (currentUser) {
      saveUserPrefsToCloud(currentUser.uid, {
        uiLanguage: nextLang,
        readingScale,
        ageTier,
        chatBackdropEnabled,
      }).catch(() => {});
    }
  }

  function handleChangeReadingScale(nextScale: ReadingScale) {
    setReadingScale(nextScale);
    if (currentUser) {
      saveUserPrefsToCloud(currentUser.uid, {
        uiLanguage,
        readingScale: nextScale,
        ageTier,
        chatBackdropEnabled,
      }).catch(() => {});
    }
  }

  function handleChangeAgeTier(nextTier: AgeTier) {
    setAgeTier(nextTier);
    if (currentUser) {
      saveUserPrefsToCloud(currentUser.uid, {
        uiLanguage,
        readingScale,
        ageTier: nextTier,
        chatBackdropEnabled,
      }).catch(() => {});
    }
  }

  function handleToggleBackdrop() {
    const next = !chatBackdropEnabled;
    setChatBackdropEnabled(next);
    if (currentUser) {
      saveUserPrefsToCloud(currentUser.uid, {
        uiLanguage,
        readingScale,
        ageTier,
        chatBackdropEnabled: next,
      }).catch(() => {});
    }
  }

  function persistConvMeta(nextConv: ConversationRecord) {
    if (!currentUser) return;
    saveConversationMetaToCloud(currentUser.uid, nextConv).catch(() => {});
  }

  function handleChangeReplyMode(mode: ReplyLanguageMode) {
    const nextConv: ConversationRecord = {
      ...activeConversation,
      replyLanguageMode: mode,
      updatedAt: new Date().toISOString(),
    };
    updateConversation(activeCharacter.id, () => nextConv);
    persistConvMeta(nextConv);
  }

  function handleChangeNarrativeStyle(style: NarrativeStyle) {
    const nextConv: ConversationRecord = {
      ...activeConversation,
      narrativeStyle: style,
      updatedAt: new Date().toISOString(),
    };
    updateConversation(activeCharacter.id, () => nextConv);
    persistConvMeta(nextConv);
  }

  function handleSaveMemory(notes: string) {
    const nextConv: ConversationRecord = {
      ...activeConversation,
      memoryNotes: notes.slice(0, 5000),
      updatedAt: new Date().toISOString(),
    };
    updateConversation(activeCharacter.id, () => nextConv);
    persistConvMeta(nextConv);
  }

  function handleSavePersona(persona: string) {
    const nextConv: ConversationRecord = {
      ...activeConversation,
      userPersona: persona.slice(0, 1000),
      updatedAt: new Date().toISOString(),
    };
    updateConversation(activeCharacter.id, () => nextConv);
    persistConvMeta(nextConv);
  }

  function handlePinMessageToMemory(msg: ChatMessage) {
    const speaker = msg.role === 'user' ? 'User' : activeCharacter.name;
    const clean = msg.content.replace(/\s+/g, ' ').trim().slice(0, 240);
    const bullet = `- ${speaker}: ${clean}`;
    const existing = activeConversation.memoryNotes.trim();
    const merged = existing ? `${existing}\n${bullet}` : bullet;
    handleSaveMemory(merged.slice(0, 5000));
    setPinnedId(msg.id);
    setTimeout(() => setPinnedId((prev) => (prev === msg.id ? null : prev)), 1600);
  }

  async function handleSummarizeMemory() {
    if (isSummarizingMemory || activeConversation.messages.length < 2) return;
    setIsSummarizingMemory(true);
    try {
      const res = await fetch('/api/summarize-memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterName: activeCharacter.name,
          existingMemory: activeConversation.memoryNotes,
          scenario: activeCharacter.scenario[uiLanguage],
          targetLanguage: uiLanguage,
          history: activeConversation.messages.slice(-80).map((m) => ({
            role: m.role,
            content: m.content,
            language: m.language,
          })),
        }),
      });
      const data = (await res.json()) as { summary?: string; error?: string };
      if (!res.ok || !data.summary) {
        throw new Error(data.error || t.errorGeneric);
      }
      const nextConv: ConversationRecord = {
        ...activeConversation,
        memoryNotes: data.summary.slice(0, 5000),
        lastSummarizedCount: activeConversation.messages.length,
        updatedAt: new Date().toISOString(),
      };
      updateConversation(activeCharacter.id, () => nextConv);
      persistConvMeta(nextConv);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsSummarizingMemory(false);
    }
  }

  function handleClearChat() {
    const lang = activeConversation.lastDetectedLanguage || uiLanguage;
    const now = new Date().toISOString();
    const initMsg: ChatMessage = {
      id: `msg_${activeCharacter.id}_${Date.now()}`,
      role: 'assistant',
      content: activeCharacter.greetings[lang] ?? activeCharacter.greetings[uiLanguage],
      createdAt: now,
      language: lang,
      dir: getDirectionForLanguage(lang),
      mood: activeConversation.currentMood ?? 'calm',
      detectionConfidence: 'high',
    };
    const nextConv: ConversationRecord = {
      ...activeConversation,
      updatedAt: now,
      messages: [initMsg],
    };
    updateConversation(activeCharacter.id, () => nextConv);
    if (currentUser) {
      clearConversationMessagesInCloud(currentUser.uid, activeCharacter.id)
        .then(() => saveConversationMetaToCloud(currentUser.uid, nextConv))
        .then(() => saveMessageToCloud(currentUser.uid, activeCharacter.id, initMsg))
        .catch(() => {});
    }
    setErrorMessage(null);
  }

  function handleSaveCharacter(
    char: CharacterProfile,
    defaultMode: ReplyLanguageMode,
    isEdit: boolean
  ) {
    if (isEdit) {
      if (char.isCustom) {
        setCustomCharacters((prev) =>
          prev.some((c) => c.id === char.id)
            ? prev.map((c) => (c.id === char.id ? char : c))
            : [char, ...prev]
        );
        setCloudCharacters((prev) => prev.map((c) => (c.id === char.id ? char : c)));
        if (currentUser) {
          saveCharacterToCloud(currentUser.uid, char, uiLanguage, false).catch(() => {});
        }
      } else {
        setCharacterOverrides((prev) => ({
          ...prev,
          [char.id]: {
            name: char.name,
            avatarUrl: char.avatarUrl,
            imageFocus: char.imageFocus,
            scenario: char.scenario,
            personality: char.personality,
            role: char.role,
            visibility: char.visibility,
            accentColor: char.accentColor,
            greetings: char.greetings,
            voicePrompt: char.voicePrompt,
          },
        }));
      }
      setEditingCharacter(null);
      return;
    }

    const greetingLang: SupportedLanguage =
      defaultMode === 'auto' ? uiLanguage : defaultMode;
    const now = new Date().toISOString();
    const initialMood: CharacterMood =
      char.category === 'cold'
        ? 'cold'
        : char.category === 'fiery'
          ? 'annoyed'
          : char.category === 'chaotic'
            ? 'chaotic'
            : char.category === 'teasing'
              ? 'amused'
              : 'calm';

    const initMsg: ChatMessage = {
      id: `msg_${char.id}_init`,
      role: 'assistant',
      content: char.greetings[greetingLang],
      createdAt: now,
      language: greetingLang,
      dir: getDirectionForLanguage(greetingLang),
      mood: initialMood,
      detectionConfidence: 'high',
    };

    const newConv: ConversationRecord = {
      id: `conv_${char.id}`,
      characterId: char.id,
      replyLanguageMode: defaultMode,
      narrativeStyle: 'story',
      lastDetectedLanguage: greetingLang,
      currentMood: initialMood,
      memoryNotes: '',
      userPersona: '',
      updatedAt: now,
      messages: [initMsg],
    };

    setCustomCharacters((prev) => [char, ...prev]);
    setConversations((prev) => ({ ...prev, [char.id]: newConv }));
    setActiveCharacterId(char.id);
    setActiveView('studio');

    if (currentUser) {
      saveCharacterToCloud(currentUser.uid, char, uiLanguage, true)
        .then(() => saveConversationMetaToCloud(currentUser.uid, newConv))
        .then(() => saveMessageToCloud(currentUser.uid, char.id, initMsg))
        .catch(() => {});
    }
  }

  function handleDeleteCustomCharacter() {
    if (!activeCharacter.isCustom) return;
    const targetId = activeCharacter.id;
    setCustomCharacters((prev) => prev.filter((c) => c.id !== targetId));
    setCloudCharacters((prev) => prev.filter((c) => c.id !== targetId));
    setConversations((prev) => {
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
    if (currentUser) {
      deleteCharacterFromCloud(targetId).catch(() => {});
    }
    setActiveCharacterId('kieran');
    setShowContextMobile(false);
  }

  function wrapSelectionInComposer(prefix: string, suffix: string) {
    const el = textareaRef.current;
    if (!el) {
      setDraft((prev) => `${prev}${prev ? ' ' : ''}${prefix}${suffix}`);
      return;
    }
    const start = el.selectionStart ?? draft.length;
    const end = el.selectionEnd ?? draft.length;
    const selected = draft.slice(start, end);
    const next = draft.slice(0, start) + prefix + selected + suffix + draft.slice(end);
    setDraft(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = selected
        ? start + prefix.length + selected.length + suffix.length
        : start + prefix.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  async function sendMessage(
    rawText: string,
    options?: {
      skipAddingUserMessage?: boolean;
      baseMessages?: ChatMessage[];
      rerollTargetId?: string;
    }
  ) {
    const text = rawText.trim();
    if (!text || isSending) return;

    const char = activeCharacter;
    const conv = activeConversation;
    const detected = detectTextLanguage(text, conv.lastDetectedLanguage);
    const prevDetected = conv.lastDetectedLanguage;
    const switchedFrom =
      conv.replyLanguageMode === 'auto' &&
      detected.confidence !== 'low' &&
      prevDetected &&
      prevDetected !== detected.code
        ? prevDetected
        : undefined;

    const baseHistory = options?.baseMessages ?? conv.messages;
    const userMsgId = `msg_u_${Date.now()}`;
    const now = new Date().toISOString();

    const userMessage: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: text,
      createdAt: now,
      language: detected.code,
      dir: detected.dir,
      detectionConfidence: detected.confidence,
      switchedFrom,
    };

    const nextMessages = options?.skipAddingUserMessage
      ? baseHistory
      : [...baseHistory, userMessage];

    if (!options?.skipAddingUserMessage) {
      setDraft('');
    }
    setErrorMessage(null);
    setLastFailedPrompt(null);
    setIsSending(true);

    if (!options?.rerollTargetId) {
      updateConversation(char.id, (prev) => ({
        ...prev,
        messages: nextMessages,
        lastDetectedLanguage: detected.code,
        updatedAt: now,
      }));
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          character: {
            name: char.name,
            category: char.category,
            universe: char.universe,
            scenario: char.scenario[uiLanguage],
            voicePrompt: char.voicePrompt,
            role: char.role[uiLanguage],
            personality: char.personality[uiLanguage],
          },
          history: baseHistory.slice(-80).map((m) => ({
            role: m.role,
            content: m.content,
            language: m.language,
          })),
          message: text,
          replyLanguageMode: conv.replyLanguageMode,
          detectedHint: detected.code,
          narrativeStyle: conv.narrativeStyle,
          ageTier,
          memoryNotes: conv.memoryNotes,
          userPersona: conv.userPersona ?? '',
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        detectedUserLanguage?: string;
        replyLanguage?: string;
        mood?: CharacterMood;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || t.errorGeneric);
      }

      const confirmedUserLang: SupportedLanguage = isSupportedLanguage(data.detectedUserLanguage)
        ? data.detectedUserLanguage
        : detected.code;

      const replyLang: SupportedLanguage = isSupportedLanguage(data.replyLanguage)
        ? data.replyLanguage
        : conv.replyLanguageMode !== 'auto'
          ? conv.replyLanguageMode
          : confirmedUserLang;

      const nextMood: CharacterMood = data.mood ?? conv.currentMood ?? 'calm';

      if (options?.rerollTargetId) {
        const targetId = options.rerollTargetId;
        const existingMsg = conv.messages.find((m) => m.id === targetId);
        const existingAlts = swipeHistory[targetId] ?? (
          existingMsg
            ? [{ content: existingMsg.content, language: existingMsg.language, mood: existingMsg.mood }]
            : []
        );
        const newAlts: SwipeAlternative[] = [
          ...existingAlts,
          { content: data.reply, language: replyLang, mood: nextMood },
        ];
        setSwipeHistory((prev) => ({ ...prev, [targetId]: newAlts }));
        setSwipeIndex((prev) => ({ ...prev, [targetId]: newAlts.length - 1 }));

        updateConversation(char.id, (prev) => ({
          ...prev,
          currentMood: nextMood,
          messages: prev.messages.map((m) =>
            m.id === targetId
              ? {
                  ...m,
                  content: data.reply!,
                  language: replyLang,
                  dir: getDirectionForLanguage(replyLang),
                  mood: nextMood,
                }
              : m
          ),
          updatedAt: new Date().toISOString(),
        }));
      } else {
        const assistantMessage: ChatMessage = {
          id: `msg_a_${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          createdAt: new Date().toISOString(),
          language: replyLang,
          dir: getDirectionForLanguage(replyLang),
          mood: nextMood,
          detectionConfidence: 'high',
          switchedFrom:
            conv.replyLanguageMode === 'auto' && prevDetected !== confirmedUserLang
              ? prevDetected
              : undefined,
        };

        updateConversation(char.id, (prev) => {
          const updatedMsgs = prev.messages.map((m) =>
            m.id === userMsgId
              ? {
                  ...m,
                  language: confirmedUserLang,
                  dir: getDirectionForLanguage(confirmedUserLang),
                  detectionConfidence: 'high' as const,
                  switchedFrom:
                    conv.replyLanguageMode === 'auto' && prevDetected !== confirmedUserLang
                      ? prevDetected
                      : undefined,
                }
              : m
          );
          return {
            ...prev,
            lastDetectedLanguage: confirmedUserLang,
            currentMood: nextMood,
            messages: [...updatedMsgs, assistantMessage],
            updatedAt: new Date().toISOString(),
          };
        });

        // Persist conversation meta FIRST, then user & assistant messages (satisfies parent exists() rule)
        if (currentUser) {
          const metaToSave: ConversationRecord = {
            ...conv,
            lastDetectedLanguage: confirmedUserLang,
            currentMood: nextMood,
            updatedAt: new Date().toISOString(),
          };
          saveConversationMetaToCloud(currentUser.uid, metaToSave)
            .then(async () => {
              if (!options?.skipAddingUserMessage) {
                await saveMessageToCloud(currentUser.uid, char.id, {
                  ...userMessage,
                  language: confirmedUserLang,
                  dir: getDirectionForLanguage(confirmedUserLang),
                });
              }
              await saveMessageToCloud(currentUser.uid, char.id, assistantMessage);
            })
            .catch(() => {});
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.errorGeneric;
      setErrorMessage(msg);
      setLastFailedPrompt(text);
    } finally {
      setIsSending(false);
    }
  }

  async function handleRerollLastReply() {
    if (isSending || !lastAssistantMessage) return;
    const msgs = activeConversation.messages;
    const lastUserIdx = [...msgs].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;
    const userIndex = msgs.length - 1 - lastUserIdx;
    const targetUserMessage = msgs[userIndex];
    const contextBeforeReply = msgs.slice(0, userIndex + 1);
    await sendMessage(targetUserMessage.content, {
      skipAddingUserMessage: true,
      baseMessages: contextBeforeReply,
      rerollTargetId: lastAssistantMessage.id,
    });
  }

  function handleSwipeSelect(messageId: string, delta: number) {
    const alts = swipeHistory[messageId];
    if (!alts || alts.length <= 1) return;
    const curr = swipeIndex[messageId] ?? alts.length - 1;
    const nextIdx = (curr + delta + alts.length) % alts.length;
    const chosen = alts[nextIdx];
    setSwipeIndex((prev) => ({ ...prev, [messageId]: nextIdx }));
    updateConversation(activeCharacter.id, (prev) => ({
      ...prev,
      currentMood: chosen.mood ?? prev.currentMood,
      messages: prev.messages.map((m) =>
        m.id === messageId
          ? {
              ...m,
              content: chosen.content,
              language: chosen.language,
              dir: getDirectionForLanguage(chosen.language),
              mood: chosen.mood,
            }
          : m
      ),
    }));
  }

  async function handleToggleMeaning(message: ChatMessage) {
    const isOpen = Boolean(openMeaningIds[message.id]);
    if (isOpen) {
      setOpenMeaningIds((prev) => ({ ...prev, [message.id]: false }));
      return;
    }

    setOpenMeaningIds((prev) => ({ ...prev, [message.id]: true }));
    if (message.nuances?.[uiLanguage]) return;

    setLoadingMeaningIds((prev) => ({ ...prev, [message.id]: true }));
    try {
      const res = await fetch('/api/translate-nuance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: message.content,
          sourceLanguage: message.language,
          targetLanguage: uiLanguage,
          characterName: activeCharacter.name,
        }),
      });
      const data = (await res.json()) as Partial<MessageNuance> & { error?: string };
      if (!res.ok || !data.translation) {
        throw new Error(data.error || t.errorGeneric);
      }

      const nuance: MessageNuance = {
        targetLanguage: uiLanguage,
        translation: data.translation,
        toneNote: data.toneNote || '',
      };

      updateConversation(activeCharacter.id, (prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m.id === message.id
            ? { ...m, nuances: { ...(m.nuances ?? {}), [uiLanguage]: nuance } }
            : m
        ),
      }));
    } catch {
      setOpenMeaningIds((prev) => ({ ...prev, [message.id]: false }));
      setErrorMessage(t.errorGeneric);
    } finally {
      setLoadingMeaningIds((prev) => ({ ...prev, [message.id]: false }));
    }
  }

  function handleCopyMessage(message: ChatMessage) {
    navigator.clipboard?.writeText(message.content).catch(() => {});
    setCopiedId(message.id);
    setTimeout(() => setCopiedId((prev) => (prev === message.id ? null : prev)), 1500);
  }

  const sidebarList = (
    <div className="flex h-full flex-col bg-[#12141A]">
      <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
        <span className="text-xs font-semibold text-white">{t.conversationsSidebarTitle}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A1A1AA] transition-colors hover:bg-white/10 hover:text-white"
            title={t.createCharacterButton}
            aria-label={t.createCharacterButton}
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowSidebarMobile(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A1A1AA] hover:bg-white/10 md:hidden"
            aria-label={t.cancelButton}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Sidebar Search */}
      <div className="border-b border-white/[0.06] px-2.5 pt-2.5 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A] start-2.5" />
          <input
            type="text"
            dir="auto"
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder={extra.searchCharactersPlaceholder}
            className="h-8 w-full rounded-lg border border-white/10 bg-[#0C0D10] ps-8 pe-7 text-xs text-white placeholder:text-[#71717A] outline-none focus:border-white/30"
          />
          {sidebarQuery ? (
            <button
              type="button"
              onClick={() => setSidebarQuery('')}
              aria-label={u.clearSearchLabel}
              className="absolute top-1/2 -translate-y-1/2 rounded p-0.5 text-[#71717A] hover:text-white end-1.5"
            >
              <X className="h-3 w-3" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Compact Vibe Filter Strip */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-white/[0.06] px-2.5 py-2">
        {SIDEBAR_FILTERS.map((cat) => {
          const active = sidebarFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSidebarFilter(cat)}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-[#0C0D10]'
                  : 'text-[#9CA3AF] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {getCategoryLabel(cat, uiLanguage)}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {filteredSidebarCharacters.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-[#71717A]">
            {extra.noCharactersMatch}
          </div>
        ) : null}
        {filteredSidebarCharacters.map((char) => {
          const isSelected = char.id === activeCharacter.id;
          const conv = conversations[char.id];
          const lastMsg = conv?.messages[conv.messages.length - 1];

          return (
            <button
              key={char.id}
              type="button"
              onClick={() => selectCharacter(char.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-start transition-colors ${
                isSelected ? 'bg-white/[0.1]' : 'hover:bg-white/[0.05]'
              }`}
            >
              <CharacterAvatar character={char} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-sm font-semibold text-white">
                      {char.name}
                    </span>
                    {(char.visibility ?? 'public') === 'private' ? (
                      <Lock className="h-3 w-3 shrink-0 text-amber-300" />
                    ) : null}
                  </span>
                  <span className="text-[10px] text-[#9CA3AF] shrink-0">
                    {getUniverseLabel(char.universe, uiLanguage)}
                  </span>
                </div>
                <p
                  dir={lastMsg?.dir ?? uiMeta.dir}
                  className="mt-0.5 truncate text-xs text-[#9CA3AF]"
                >
                  {lastMsg ? lastMsg.content.replace(/\*/g, '') : char.role[uiLanguage]}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  const liveDetectedMeta = liveDetection ? getLanguageMeta(liveDetection.code) : null;
  const effectiveReplyMeta =
    activeConversation.replyLanguageMode === 'auto'
      ? liveDetectedMeta
      : getLanguageMeta(activeConversation.replyLanguageMode);

  const canRegenerate =
    !isSending && activeConversation.messages.some((m) => m.role === 'user');
  const currentMoodLabel = getMoodLabel(activeConversation.currentMood, uiLanguage);

  return (
    <div className="flex min-h-screen flex-col bg-[#0C0D10] text-[#F4F4F6]">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        uiLanguage={uiLanguage}
        onChangeUiLanguage={handleChangeUiLanguage}
        user={currentUser}
        authLoading={authLoading}
        onSignIn={handleGoogleSignIn}
        onSignOut={handleGoogleSignOut}
      />

      {activeView === 'characters' ? (
        <CharactersView
          characters={allCharacters}
          conversations={conversations}
          uiLanguage={uiLanguage}
          onSelectCharacter={selectCharacter}
          onOpenCreateModal={() => {
            setEditingCharacter(null);
            setShowCreateModal(true);
          }}
          onEditCharacter={(char) => {
            setEditingCharacter(char);
            setShowCreateModal(true);
          }}
        />
      ) : activeView === 'languages' ? (
        <LanguagesView
          uiLanguage={uiLanguage}
          onChangeUiLanguage={handleChangeUiLanguage}
          characters={allCharacters}
          conversations={conversations}
          onResetConversationToAuto={(charId) =>
            updateConversation(charId, (prev) => ({
              ...prev,
              replyLanguageMode: 'auto',
              updatedAt: new Date().toISOString(),
            }))
          }
          onOpenCharacter={selectCharacter}
        />
      ) : (
        <div className="flex h-[calc(100vh-56px)] w-full overflow-hidden">
          {/* Desktop Start Sidebar */}
          <div className="hidden w-[276px] shrink-0 border-e border-white/[0.08] md:block">
            {sidebarList}
          </div>

          {/* Mobile Sidebar Drawer */}
          {showSidebarMobile ? (
            <div className="fixed inset-0 z-40 flex md:hidden">
              <div className="w-[290px] max-w-[85vw] shadow-2xl">{sidebarList}</div>
              <button
                type="button"
                aria-label={t.cancelButton}
                className="flex-1 bg-black/60"
                onClick={() => setShowSidebarMobile(false)}
              />
            </div>
          ) : null}

          {/* Main Atmospheric Chai-Inspired Conversation Canvas */}
          <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#0C0D10]">
            {/* Chai-style Blurred Atmospheric Character Portrait Backdrop */}
            {chatBackdropEnabled && activeCharacter.avatarUrl ? (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <img
                  src={activeCharacter.avatarUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-110 object-cover opacity-[0.18] blur-[22px] transition-opacity duration-500"
                  style={{
                    objectPosition: `50% ${
                      typeof activeCharacter.imageFocus === 'number'
                        ? activeCharacter.imageFocus
                        : 15
                    }%`,
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0C0D10]/70 via-[#0C0D10]/75 to-[#0C0D10]/95" />
              </div>
            ) : null}

            {/* Subtle dynamic mood wash tinted by active character's vibe */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-[0.18] transition-colors duration-500"
              style={{
                background: `radial-gradient(ellipse at 50% 0%, ${activeCharacter.accentColor}, transparent 70%)`,
              }}
            />

            {/* Conversation Header Strip */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#101217]/80 px-4 py-3 backdrop-blur-md md:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowSidebarMobile(true)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#A1A1AA] hover:bg-white/10 hover:text-white md:hidden"
                  aria-label={t.conversationsSidebarTitle}
                >
                  <Menu className="h-4 w-4" />
                </button>
                <CharacterAvatar character={activeCharacter} size="sm" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="truncate text-sm font-semibold text-white">
                      {activeCharacter.name}
                    </h1>
                    {currentMoodLabel ? (
                      <>
                        <span className="text-xs text-[#52525B]" aria-hidden="true">
                          ·
                        </span>
                        <span className="truncate text-xs text-[#D4D4D8]">
                          {extra.moodPrefix} {currentMoodLabel}
                        </span>
                      </>
                    ) : null}
                    <span className="text-xs text-[#52525B]" aria-hidden="true">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.innerWidth < 1024) {
                          setShowContextMobile(true);
                        } else {
                          setShowContextDesktop(true);
                        }
                      }}
                      className={`shrink-0 rounded px-1.5 py-0.5 text-[10.5px] font-medium transition-colors whitespace-nowrap ${
                        ageTier === 'adult18'
                          ? 'bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                          : 'bg-white/10 text-[#D4D4D8] hover:bg-white/15'
                      }`}
                    >
                      {ageTier === 'adult18'
                        ? AGE_MODE_LABELS[uiLanguage].badgeAdult
                        : AGE_MODE_LABELS[uiLanguage].badgeStandard}
                    </button>
                  </div>
                  <p className="truncate text-xs text-[#9CA3AF]">
                    {activeCharacter.origin[uiLanguage]}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-xs text-[#E4E4E7]">
                  <Languages className="h-3.5 w-3.5 text-[#A1A1AA] shrink-0" />
                  <select
                    aria-label={t.replyLanguageLabel}
                    value={activeConversation.replyLanguageMode}
                    onChange={(e) => handleChangeReplyMode(e.target.value as ReplyLanguageMode)}
                    className="bg-transparent text-xs font-medium text-white outline-none"
                  >
                    <option value="auto" className="bg-[#15171E] text-white">
                      {t.autoDetectLabel}
                    </option>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code} className="bg-[#15171E] text-white">
                        {lang.nativeName}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      setShowContextMobile(true);
                    } else {
                      setShowContextDesktop((prev) => !prev);
                    }
                  }}
                  className="flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 text-xs font-medium text-[#E4E4E7] transition-colors hover:bg-white/[0.1] whitespace-nowrap shrink-0"
                >
                  <PanelRightOpen className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {showContextDesktop ? t.hideContextButton : t.showContextButton}
                  </span>
                </button>
              </div>
            </div>

            {/* Messages Stream */}
            <div className="relative z-10 flex-1 overflow-y-auto px-4 py-6 md:px-8">
              <div className="mx-auto max-w-3xl space-y-5">
                {/* Classic Chai Opening Scene & Events Card */}
                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-[#C4C4CC]">
                  <div className="mb-1 flex items-center gap-2 text-[11px] font-medium text-white/90">
                    <span>{SCENARIO_UI_LABELS[uiLanguage].sceneBannerLabel}</span>
                    <span className="text-white/30" aria-hidden="true">·</span>
                    <span>{getUniverseLabel(activeCharacter.universe, uiLanguage)}</span>
                    <span className="text-white/30" aria-hidden="true">·</span>
                    <span>{getCategoryLabel(activeCharacter.category, uiLanguage)}</span>
                  </div>
                  <p>{activeCharacter.scenario[uiLanguage]}</p>
                </div>

                {activeConversation.messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const msgLangMeta = getLanguageMeta(msg.language);
                  const nuance = msg.nuances?.[uiLanguage];
                  const isMeaningOpen = Boolean(openMeaningIds[msg.id]);
                  const isMeaningLoading = Boolean(loadingMeaningIds[msg.id]);
                  const isLastAssistant = !isUser && lastAssistantMessage?.id === msg.id;
                  const alts = swipeHistory[msg.id] ?? [];
                  const currentAltIdx = swipeIndex[msg.id] ?? Math.max(0, alts.length - 1);

                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser ? (
                        <div className="pt-0.5">
                          <CharacterAvatar character={activeCharacter} size="xs" />
                        </div>
                      ) : null}

                      <div
                        className={`flex max-w-[86%] flex-col sm:max-w-[78%] ${
                          isUser ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`w-full rounded-2xl px-4 py-3.5 ${
                            isUser
                              ? 'text-white shadow-sm'
                              : 'border border-white/[0.08] bg-[#161920]/95 text-[#F4F4F6]'
                          }`}
                          style={
                            isUser
                              ? { backgroundColor: activeCharacter.accentColor }
                              : undefined
                          }
                        >
                          <RichMessageText
                            text={msg.content}
                            language={msg.language}
                            dir={msg.dir}
                            isUser={isUser}
                            scale={readingScale}
                          />
                        </div>

                        {/* Optional On-Demand Nuance Translation */}
                        {!isUser && isMeaningOpen ? (
                          <div
                            dir={uiMeta.dir}
                            className="mt-2 w-full rounded-xl border border-white/10 bg-[#12141A] px-3.5 py-2.5 text-xs text-[#E4E4E7]"
                          >
                            {isMeaningLoading ? (
                              <span className="text-[#9CA3AF]">{t.translatingLabel}</span>
                            ) : nuance ? (
                              <div className="space-y-1.5">
                                <RichMessageText
                                  text={nuance.translation}
                                  language={uiLanguage}
                                  dir={uiMeta.dir}
                                  scale="sm"
                                />
                                {nuance.toneNote ? (
                                  <p className="border-t border-white/[0.08] pt-1.5 text-[11px] leading-relaxed text-[#A1A1AA]">
                                    <span className="font-medium text-white">
                                      {t.toneNoteLabel}:{' '}
                                    </span>
                                    {nuance.toneNote}
                                  </p>
                                ) : null}
                              </div>
                            ) : null}
                          </div>
                        ) : null}

                        {/* Chai-style Swipe / Reroll + Quiet Metadata */}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-[11px] text-[#71717A]">
                          <span className="tabular-nums">
                            {formatMessageTime(msg.createdAt, uiMeta.locale)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{msgLangMeta.nativeName}</span>
                          {msg.switchedFrom && msg.switchedFrom !== msg.language ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#D4D4D8]">
                                {t.switchedFromLabel}{' '}
                                {getLanguageMeta(msg.switchedFrom).nativeName}
                              </span>
                            </>
                          ) : null}

                          {!isUser ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() => handleToggleMeaning(msg)}
                                className="hover:text-white transition-colors"
                              >
                                {isMeaningOpen ? t.hideMeaningButton : t.viewMeaningButton}
                              </button>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() => handleCopyMessage(msg)}
                                className="inline-flex items-center gap-1 hover:text-white transition-colors"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    <span>{t.copiedLabel}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    <span>{t.copyButton}</span>
                                  </>
                                )}
                              </button>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() => handlePinMessageToMemory(msg)}
                                className="inline-flex items-center gap-1 hover:text-white transition-colors"
                              >
                                {pinnedId === msg.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-400" />
                                    <span>{u.pinnedToast}</span>
                                  </>
                                ) : (
                                  <>
                                    <BookmarkPlus className="h-3 w-3" />
                                    <span>{u.pinToMemoryButton}</span>
                                  </>
                                )}
                              </button>
                              {isLastAssistant && canRegenerate ? (
                                <>
                                  <span aria-hidden="true">·</span>
                                  {alts.length > 1 ? (
                                    <span className="inline-flex items-center gap-1 text-[#D4D4D8] tabular-nums">
                                      <button
                                        type="button"
                                        onClick={() => handleSwipeSelect(msg.id, -1)}
                                        className="rounded p-0.5 hover:bg-white/10 hover:text-white"
                                        aria-label="Previous reply"
                                      >
                                        <ChevronLeft className="h-3 w-3" />
                                      </button>
                                      <span>
                                        {currentAltIdx + 1}/{alts.length}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => handleSwipeSelect(msg.id, 1)}
                                        className="rounded p-0.5 hover:bg-white/10 hover:text-white"
                                        aria-label="Next reply"
                                      >
                                        <ChevronRight className="h-3 w-3" />
                                      </button>
                                    </span>
                                  ) : null}
                                  <button
                                    type="button"
                                    onClick={handleRerollLastReply}
                                    className="inline-flex items-center gap-1 text-[#D4D4D8] hover:text-white transition-colors"
                                  >
                                    <RefreshCw className="h-3 w-3" />
                                    <span>{extra.regenerateReply}</span>
                                  </button>
                                </>
                              ) : null}
                            </>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Suggested Banter Starters */}
                {activeConversation.messages.length <= 1 && !isSending ? (
                  <div className="pt-2">
                    <div className="mb-2 text-xs font-medium text-[#9CA3AF]">
                      {t.startersHeading}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(
                        activeCharacter.starters[activeConversation.lastDetectedLanguage] ??
                        activeCharacter.starters[uiLanguage] ??
                        activeCharacter.starters.en
                      ).map((starter, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => sendMessage(starter)}
                          dir={detectTextLanguage(starter, uiLanguage).dir}
                          className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-start text-xs leading-relaxed text-[#E4E4E7] transition-colors hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
                        >
                          {starter}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Expressive Composing State */}
                {isSending ? (
                  <div className="flex items-center gap-3">
                    <CharacterAvatar character={activeCharacter} size="xs" />
                    <div className="rounded-2xl border border-white/[0.08] bg-[#161920] px-4 py-3 text-xs text-[#A1A1AA]">
                      {activeCharacter.name} · {t.sendingLabel}
                    </div>
                  </div>
                ) : null}

                {/* Error Notice */}
                {errorMessage ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-950/50 px-4 py-3 text-xs text-red-200">
                    <span>{errorMessage}</span>
                    {lastFailedPrompt ? (
                      <button
                        type="button"
                        onClick={() =>
                          sendMessage(lastFailedPrompt, {
                            skipAddingUserMessage: true,
                          })
                        }
                        className="font-semibold underline whitespace-nowrap shrink-0"
                      >
                        {t.errorRetry}
                      </button>
                    ) : null}
                  </div>
                ) : null}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Interactive Chai-Style Composer & Vibe Reactions */}
            <div className="relative z-10 border-t border-white/[0.08] bg-[#101217]/95 px-4 pb-4 pt-3 backdrop-blur-md md:px-8">
              <div className="mx-auto max-w-3xl">
                {/* Action helpers + One-click Vibe Pokes + Live Language Detection */}
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => wrapSelectionInComposer('*', '*')}
                      className="rounded-md bg-white/[0.06] px-2.5 py-1 font-medium text-[#D4D4D8] transition-colors hover:bg-white/[0.12] hover:text-white whitespace-nowrap shrink-0"
                    >
                      {extra.insertAction}
                    </button>
                    <button
                      type="button"
                      onClick={() => wrapSelectionInComposer('"', '"')}
                      className="rounded-md bg-white/[0.06] px-2.5 py-1 font-medium text-[#D4D4D8] transition-colors hover:bg-white/[0.12] hover:text-white whitespace-nowrap shrink-0"
                    >
                      {extra.insertDialogue}
                    </button>
                    {extra.vibeReactions.map((rx) => (
                      <button
                        key={rx.id}
                        type="button"
                        disabled={isSending}
                        onClick={() => sendMessage(rx.prompt)}
                        className="rounded-md bg-white/[0.04] px-2.5 py-1 font-medium text-[#A1A1AA] transition-colors hover:bg-white/[0.12] hover:text-white disabled:opacity-40 whitespace-nowrap shrink-0"
                      >
                        {rx.label}
                      </button>
                    ))}
                  </div>

                  {/* Live real-time auto-detection readout */}
                  <div className="flex items-center gap-1.5 text-[#9CA3AF]">
                    {liveDetectedMeta ? (
                      <>
                        <span>{t.detectedLivePrefix}</span>
                        <span className="font-semibold text-white">
                          {liveDetectedMeta.nativeName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{liveDetectedMeta.dir.toUpperCase()}</span>
                        {effectiveReplyMeta ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {t.willReplyIn} {effectiveReplyMeta.nativeName}
                            </span>
                          </>
                        ) : null}
                      </>
                    ) : (
                      <span className="hidden lg:inline">{extra.roleplayHint}</span>
                    )}
                  </div>
                </div>

                {/* Input Box */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage(draft);
                  }}
                  className="flex items-end gap-2.5 rounded-2xl border border-white/12 bg-[#0C0D10] p-2 transition-colors focus-within:border-white/35"
                >
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    dir={inputDir}
                    data-script={inputScript}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage(draft);
                      }
                    }}
                    placeholder={t.composerPlaceholder}
                    className="max-h-36 min-h-[42px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[14.5px] leading-relaxed text-white outline-none placeholder:text-[#71717A]"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || isSending}
                    className="flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-35 whitespace-nowrap shrink-0"
                    style={{ backgroundColor: activeCharacter.accentColor }}
                    aria-label={t.sendButton}
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{t.sendButton}</span>
                  </button>
                </form>
              </div>
            </div>
          </main>

          {/* Desktop Context & Identity Drawer */}
          {showContextDesktop ? (
            <div className="hidden w-[308px] shrink-0 border-s border-white/[0.08] lg:block">
              <ContextDrawer
                character={activeCharacter}
                conversation={activeConversation}
                uiLanguage={uiLanguage}
                readingScale={readingScale}
                ageTier={ageTier}
                chatBackdropEnabled={chatBackdropEnabled}
                isSummarizingMemory={isSummarizingMemory}
                onToggleBackdrop={handleToggleBackdrop}
                onChangeReadingScale={handleChangeReadingScale}
                onChangeAgeTier={handleChangeAgeTier}
                onChangeNarrativeStyle={handleChangeNarrativeStyle}
                onSaveMemory={handleSaveMemory}
                onSavePersona={handleSavePersona}
                onSummarizeMemory={handleSummarizeMemory}
                onEditCharacter={() => {
                  setEditingCharacter(activeCharacter);
                  setShowCreateModal(true);
                }}
                onQuickSwitchSend={(lang) => sendMessage(SWITCH_TEST_LINES[lang])}
                onClearChat={handleClearChat}
                onDeleteCharacter={
                  activeCharacter.isCustom ? handleDeleteCustomCharacter : undefined
                }
              />
            </div>
          ) : null}

          {/* Mobile Context Drawer */}
          {showContextMobile ? (
            <div className="fixed inset-0 z-40 flex justify-end lg:hidden">
              <button
                type="button"
                aria-label={t.hideContextButton}
                className="flex-1 bg-black/60"
                onClick={() => setShowContextMobile(false)}
              />
              <div className="w-[320px] max-w-[90vw] shadow-2xl">
                <ContextDrawer
                  character={activeCharacter}
                  conversation={activeConversation}
                  uiLanguage={uiLanguage}
                  readingScale={readingScale}
                  ageTier={ageTier}
                  chatBackdropEnabled={chatBackdropEnabled}
                  isSummarizingMemory={isSummarizingMemory}
                  onToggleBackdrop={handleToggleBackdrop}
                  onChangeReadingScale={handleChangeReadingScale}
                  onChangeAgeTier={handleChangeAgeTier}
                  onChangeNarrativeStyle={handleChangeNarrativeStyle}
                  onSaveMemory={handleSaveMemory}
                  onSavePersona={handleSavePersona}
                  onSummarizeMemory={handleSummarizeMemory}
                  onEditCharacter={() => {
                    setShowContextMobile(false);
                    setEditingCharacter(activeCharacter);
                    setShowCreateModal(true);
                  }}
                  onQuickSwitchSend={(lang) => {
                    setShowContextMobile(false);
                    sendMessage(SWITCH_TEST_LINES[lang]);
                  }}
                  onClearChat={handleClearChat}
                  onDeleteCharacter={
                    activeCharacter.isCustom ? handleDeleteCustomCharacter : undefined
                  }
                  onCloseMobile={() => setShowContextMobile(false)}
                />
              </div>
            </div>
          ) : null}
        </div>
      )}

      {showCreateModal ? (
        <CreateCharacterModal
          uiLanguage={uiLanguage}
          initialCharacter={editingCharacter ?? undefined}
          onClose={() => {
            setShowCreateModal(false);
            setEditingCharacter(null);
          }}
          onSave={handleSaveCharacter}
        />
      ) : null}

      <OfflineIndicator uiLanguage={uiLanguage} />
    </div>
  );
}
