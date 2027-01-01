import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  Copy,
  Languages,
  Lock,
  Menu,
  MessagesSquare,
  PanelRightOpen,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  User,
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
  ReplyChoiceOption,
  ReplyLanguageMode,
  SupportedLanguage,
  UserPersonaProfile,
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
  LAUNCH_LABELS,
  PERSONA_LABELS,
  SCENARIO_UI_LABELS,
  STUDIO_UPGRADE_LABELS,
} from './lib/extraLabels';
import {
  auth,
  completeGoogleRedirectSignIn,
  getGoogleChatAccessToken,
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
import { SearchView } from './components/SearchView';
import { AccountView } from './components/AccountView';
import { GoogleChatView } from './components/GoogleChatView';
import { ChatsListView } from './components/ChatsListView';
import { PersonaModal } from './components/PersonaModal';
import { CreateCharacterModal } from './components/CreateCharacterModal';
import { WelcomeCover } from './components/WelcomeCover';
import { HomeLoungeView, PARLOR_BACKDROP_URL } from './components/HomeLoungeView';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEY = 'novera_chai_studio_v3';

const DEFAULT_FAVORITES = ['levi_ackerman', 'gojo_satoru', 'ibn_sina'];

interface PersistedState {
  uiLanguage: SupportedLanguage;
  activeCharacterId: string;
  readingScale: ReadingScale;
  ageTier?: AgeTier;
  chatBackdropEnabled?: boolean;
  replyChoicesEnabled?: boolean;
  favoriteIds?: string[];
  customCharacters: CharacterProfile[];
  characterOverrides?: Record<string, Partial<CharacterProfile>>;
  userPersonas?: UserPersonaProfile[];
  conversations: Record<string, ConversationRecord>;
}

interface SwipeAlternative {
  content: string;
  language: SupportedLanguage;
  mood?: CharacterMood;
  toneTag?: string;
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
        : 'levi_ackerman';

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
      replyChoicesEnabled:
        typeof parsed.replyChoicesEnabled === 'boolean' ? parsed.replyChoicesEnabled : true,
      favoriteIds: Array.isArray(parsed.favoriteIds)
        ? parsed.favoriteIds
        : DEFAULT_FAVORITES,
      customCharacters,
      characterOverrides:
        parsed.characterOverrides && typeof parsed.characterOverrides === 'object'
          ? parsed.characterOverrides
          : {},
      userPersonas: Array.isArray(parsed.userPersonas) ? parsed.userPersonas : [],
      conversations: mergedConvs,
    };
  } catch {
    return {
      uiLanguage: 'ar',
      activeCharacterId: 'levi_ackerman',
      readingScale: 'md',
      ageTier: 'standard',
      chatBackdropEnabled: true,
      replyChoicesEnabled: true,
      favoriteIds: DEFAULT_FAVORITES,
      customCharacters: [],
      characterOverrides: {},
      userPersonas: [],
      conversations: createInitialConversations(DEFAULT_CHARACTERS, 'ar'),
    };
  }
}

export default function App() {
  const [initialState] = useState<PersistedState>(() => loadPersistedState());
  const [uiLanguage, setUiLanguage] = useState<SupportedLanguage>(initialState.uiLanguage);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(
    initialState.favoriteIds ?? DEFAULT_FAVORITES
  );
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
  const [replyChoicesEnabled, setReplyChoicesEnabled] = useState<boolean>(
    initialState.replyChoicesEnabled ?? true
  );
  const [showWelcomeCover, setShowWelcomeCover] = useState<boolean>(true);
  const [characterOverrides, setCharacterOverrides] = useState<
    Record<string, Partial<CharacterProfile>>
  >(initialState.characterOverrides ?? {});
  const [cloudCharacters, setCloudCharacters] = useState<CharacterProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [googleChatToken, setGoogleChatToken] = useState<string | null>(() =>
    getGoogleChatAccessToken()
  );
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [isSummarizingMemory, setIsSummarizingMemory] = useState(false);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const [sidebarFilter, setSidebarFilter] = useState<'all' | CharacterCategory>('all');
  const [sidebarQuery, setSidebarQuery] = useState('');

  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  // Chai-style swipe/reroll history per assistant message ID
  const [swipeHistory, setSwipeHistory] = useState<Record<string, SwipeAlternative[]>>({});
  const [swipeIndex, setSwipeIndex] = useState<Record<string, number>>({});

  const bgAltsAbortRef = useRef<AbortController | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<CharacterProfile | null>(null);
  const [userPersonas, setUserPersonas] = useState<UserPersonaProfile[]>(
    initialState.userPersonas ?? []
  );
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const [openPersonaEditorDirectly, setOpenPersonaEditorDirectly] = useState(false);
  const [showContextDesktop, setShowContextDesktop] = useState(true);
  const [showSidebarMobile, setShowSidebarMobile] = useState(false);
  const [showContextMobile, setShowContextMobile] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openMeaningIds, setOpenMeaningIds] = useState<Record<string, boolean>>({});
  const [loadingMeaningIds, setLoadingMeaningIds] = useState<Record<string, boolean>>({});
  const [isComposerMultiline, setIsComposerMultiline] = useState(false);
  const [isComposerOverflow, setIsComposerOverflow] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const messagesScrollRef = useRef<HTMLDivElement>(null);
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
  const launch = LAUNCH_LABELS[uiLanguage];
  const personaLabels = PERSONA_LABELS[uiLanguage];
  const uiMeta = getLanguageMeta(uiLanguage);

  const activeChatPersona = useMemo(() => {
    if (activeConversation.userPersonaId) {
      return userPersonas.find((p) => p.id === activeConversation.userPersonaId) ?? null;
    }
    return userPersonas.find((p) => p.isDefault) ?? null;
  }, [activeConversation.userPersonaId, userPersonas]);

  const featuredCharacters = useMemo(() => {
    const picks = [
      'levi_ackerman',
      'gojo_satoru',
      'ibn_sina',
      'socrates',
      'danny_phantom',
      'ben_tennyson',
    ]
      .map((id) => allCharacters.find((c) => c.id === id))
      .filter((c): c is CharacterProfile => Boolean(c));
    return picks.length >= 3 ? picks : allCharacters.slice(0, 3);
  }, [allCharacters]);

  useEffect(() => {
    document.documentElement.lang = uiLanguage;
    document.documentElement.dir = uiMeta.dir;
  }, [uiLanguage, uiMeta.dir]);

  // Startup Firestore connection check & Google Auth readiness gate
  useEffect(() => {
    testConnection();
    completeGoogleRedirectSignIn().then(() => {
      const token = getGoogleChatAccessToken();
      if (token) setGoogleChatToken(token);
    });
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthReady(true);

      if (!user) {
        setCloudCharacters([]);
        setGoogleChatToken(null);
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
        replyChoicesEnabled,
        favoriteIds,
        customCharacters,
        characterOverrides,
        userPersonas,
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
    replyChoicesEnabled,
    favoriteIds,
    customCharacters,
    characterOverrides,
    userPersonas,
    conversations,
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: streamingMsgId ? 'auto' : 'smooth',
    });
  }, [
    activeConversation.messages.length,
    activeConversation.messages[activeConversation.messages.length - 1]?.content.length,
    isSending,
    streamingMsgId,
    activeCharacter.id,
  ]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxHeight = 260;
    const rawHeight = el.scrollHeight;
    const nextHeight = Math.max(44, Math.min(rawHeight, maxHeight));
    el.style.height = `${nextHeight}px`;
    setIsComposerMultiline(rawHeight > 54 || draft.includes('\n'));
    setIsComposerOverflow(rawHeight > maxHeight);
  }, [draft, activeView, activeCharacter.id]);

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

  function handleToggleFavorite(charId: string) {
    setFavoriteIds((prev) =>
      prev.includes(charId) ? prev.filter((id) => id !== charId) : [charId, ...prev]
    );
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
      memoryNotes: notes.slice(0, 6500),
      updatedAt: new Date().toISOString(),
    };
    updateConversation(activeCharacter.id, () => nextConv);
    persistConvMeta(nextConv);
  }

  function handleSavePersona(persona: string) {
    const nextConv: ConversationRecord = {
      ...activeConversation,
      userPersona: persona.slice(0, 1200),
      updatedAt: new Date().toISOString(),
    };
    updateConversation(activeCharacter.id, () => nextConv);
    persistConvMeta(nextConv);
  }

  function handleSelectChatPersona(personaId: string | undefined) {
    const nextConv: ConversationRecord = {
      ...activeConversation,
      userPersonaId: personaId,
      updatedAt: new Date().toISOString(),
    };
    updateConversation(activeCharacter.id, () => nextConv);
    persistConvMeta(nextConv);
  }

  function handleSavePersonaProfile(saved: UserPersonaProfile) {
    setUserPersonas((prev) => {
      const cleaned = saved.isDefault
        ? prev.map((item) => ({ ...item, isDefault: false }))
        : prev;
      return cleaned.some((item) => item.id === saved.id)
        ? cleaned.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...cleaned];
    });
    if (activeView === 'studio') {
      handleSelectChatPersona(saved.id);
    }
  }

  function handleDeletePersonaProfile(personaId: string) {
    setUserPersonas((prev) => prev.filter((item) => item.id !== personaId));
    setConversations((prev) => {
      const next = { ...prev };
      for (const [key, conv] of Object.entries(next)) {
        if (conv.userPersonaId === personaId) {
          next[key] = { ...conv, userPersonaId: undefined };
        }
      }
      return next;
    });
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
    isEdit: boolean,
    initialMemory?: string
  ) {
    const trimmedMemory = (initialMemory ?? '').trim().slice(0, 6500);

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
            backstory: char.backstory,
            speechStyle: char.speechStyle,
            role: char.role,
            visibility: char.visibility,
            accentColor: char.accentColor,
            greetings: char.greetings,
            voicePrompt: char.voicePrompt,
          },
        }));
      }
      if (trimmedMemory) {
        updateConversation(char.id, (prev) => ({
          ...prev,
          memoryNotes: trimmedMemory,
          updatedAt: new Date().toISOString(),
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

    const seededMemory =
      trimmedMemory || (char.backstory?.[uiLanguage] ?? '').trim().slice(0, 6500);

    const newConv: ConversationRecord = {
      id: `conv_${char.id}`,
      characterId: char.id,
      replyLanguageMode: defaultMode,
      narrativeStyle: 'story',
      lastDetectedLanguage: greetingLang,
      currentMood: initialMood,
      memoryNotes: seededMemory,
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

    const selectedPersona = conv.userPersonaId
      ? userPersonas.find((p) => p.id === conv.userPersonaId)
      : userPersonas.find((p) => p.isDefault);
    const personaParts: string[] = [];
    if (selectedPersona) {
      const desc = selectedPersona.description.trim();
      personaParts.push(desc ? `${selectedPersona.name}: ${desc}` : selectedPersona.name);
    }
    const inlinePersona = (conv.userPersona ?? '').trim();
    if (inlinePersona && (!selectedPersona || inlinePersona !== selectedPersona.description.trim())) {
      personaParts.push(inlinePersona);
    }
    const effectiveUserPersona = personaParts.join('\n').slice(0, 1600);

    bgAltsAbortRef.current?.abort();
    const altsController = new AbortController();
    bgAltsAbortRef.current = altsController;

    const payloadBody = {
      character: {
        name: char.name,
        category: char.category,
        universe: char.universe,
        scenario: char.scenario[uiLanguage],
        voicePrompt: char.voicePrompt,
        role: char.role[uiLanguage],
        personality: char.personality[uiLanguage],
        backstory: char.backstory?.[uiLanguage] ?? '',
        speechStyle: char.speechStyle?.[uiLanguage] ?? '',
      },
      history: baseHistory.slice(-18).map((m) => ({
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
      userPersona: effectiveUserPersona,
      includeChoices: replyChoicesEnabled,
    };

    const targetAssistantId = options?.rerollTargetId ?? `msg_a_${Date.now()}`;
    let confirmedUserLang: SupportedLanguage = detected.code;
    let replyLang: SupportedLanguage =
      conv.replyLanguageMode !== 'auto' ? conv.replyLanguageMode : detected.code;
    let nextMood: CharacterMood = conv.currentMood ?? 'calm';
    let accumulated = '';
    let insertedAssistantBubble = false;

    const applyStreamChunk = (currentText: string) => {
      if (options?.rerollTargetId) {
        updateConversation(char.id, (prev) => ({
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === targetAssistantId
              ? {
                  ...m,
                  content: currentText,
                  language: replyLang,
                  dir: getDirectionForLanguage(replyLang),
                }
              : m
          ),
          updatedAt: new Date().toISOString(),
        }));
        return;
      }

      if (!insertedAssistantBubble) {
        insertedAssistantBubble = true;
        const assistantMessage: ChatMessage = {
          id: targetAssistantId,
          role: 'assistant',
          content: currentText,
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
        updateConversation(char.id, (prev) => ({
          ...prev,
          lastDetectedLanguage: confirmedUserLang,
          messages: [...prev.messages, assistantMessage],
          updatedAt: new Date().toISOString(),
        }));
      } else {
        updateConversation(char.id, (prev) => ({
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === targetAssistantId ? { ...m, content: currentText } : m
          ),
        }));
      }
    };

    try {
      const response = await fetch('/api/chat-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadBody),
      });

      if (!response.ok || !response.body) {
        const errJson = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || t.errorGeneric);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = '';
      let markedStreaming = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });

        let sepIdx = sseBuffer.indexOf('\n\n');
        while (sepIdx !== -1) {
          const rawBlock = sseBuffer.slice(0, sepIdx);
          sseBuffer = sseBuffer.slice(sepIdx + 2);

          for (const line of rawBlock.split('\n')) {
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;
            try {
              const evt = JSON.parse(jsonStr) as {
                type?: string;
                text?: string;
                mood?: CharacterMood;
                replyLanguage?: string;
                detectedUserLanguage?: string;
                error?: string;
              };

              if (evt.type === 'meta') {
                if (isSupportedLanguage(evt.detectedUserLanguage)) {
                  confirmedUserLang = evt.detectedUserLanguage;
                }
                if (isSupportedLanguage(evt.replyLanguage)) {
                  replyLang = evt.replyLanguage;
                }
              } else if (evt.type === 'delta' && evt.text) {
                accumulated += evt.text;
                if (!markedStreaming) {
                  markedStreaming = true;
                  setStreamingMsgId(targetAssistantId);
                }
                applyStreamChunk(accumulated);
              } else if (evt.type === 'done') {
                if (evt.mood) nextMood = evt.mood;
                if (isSupportedLanguage(evt.replyLanguage)) replyLang = evt.replyLanguage;
                if (isSupportedLanguage(evt.detectedUserLanguage)) {
                  confirmedUserLang = evt.detectedUserLanguage;
                }
              } else if (evt.type === 'error') {
                throw new Error(evt.error || t.errorGeneric);
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && parseErr.message !== t.errorGeneric) {
                // Re-throw explicit SSE errors cleanly
                if (jsonStr.includes('"type":"error"')) {
                  throw parseErr;
                }
              }
            }
          }

          sepIdx = sseBuffer.indexOf('\n\n');
        }
      }

      const finalReply = accumulated.trim();
      if (!finalReply) {
        throw new Error(t.errorGeneric);
      }

      const primaryChoice: SwipeAlternative = {
        content: finalReply,
        language: replyLang,
        mood: nextMood,
      };

      if (options?.rerollTargetId) {
        const existingMsg = conv.messages.find((m) => m.id === targetAssistantId);
        const existingAlts = swipeHistory[targetAssistantId] ?? (
          existingMsg
            ? [{ content: existingMsg.content, language: existingMsg.language, mood: existingMsg.mood }]
            : []
        );
        const newAlts = existingAlts.some((e) => e.content === finalReply)
          ? existingAlts
          : [...existingAlts, primaryChoice];
        const newIdx = existingAlts.length < newAlts.length ? existingAlts.length : newAlts.length - 1;
        setSwipeHistory((prev) => ({ ...prev, [targetAssistantId]: newAlts }));
        setSwipeIndex((prev) => ({ ...prev, [targetAssistantId]: newIdx }));

        updateConversation(char.id, (prev) => ({
          ...prev,
          currentMood: nextMood,
          messages: prev.messages.map((m) =>
            m.id === targetAssistantId
              ? {
                  ...m,
                  content: finalReply,
                  language: replyLang,
                  dir: getDirectionForLanguage(replyLang),
                  mood: nextMood,
                }
              : m
          ),
          updatedAt: new Date().toISOString(),
        }));
      } else {
        const finalAssistantMsg: ChatMessage = {
          id: targetAssistantId,
          role: 'assistant',
          content: finalReply,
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

        updateConversation(char.id, (prev) => ({
          ...prev,
          lastDetectedLanguage: confirmedUserLang,
          currentMood: nextMood,
          messages: prev.messages.map((m) => {
            if (m.id === userMsgId) {
              return {
                ...m,
                language: confirmedUserLang,
                dir: getDirectionForLanguage(confirmedUserLang),
                detectionConfidence: 'high' as const,
                switchedFrom:
                  conv.replyLanguageMode === 'auto' && prevDetected !== confirmedUserLang
                    ? prevDetected
                    : undefined,
              };
            }
            if (m.id === targetAssistantId) {
              return finalAssistantMsg;
            }
            return m;
          }),
          updatedAt: new Date().toISOString(),
        }));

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
              await saveMessageToCloud(currentUser.uid, char.id, finalAssistantMsg);
            })
            .catch(() => {});
        }

        // Non-blocking background generation of alternative reaction choices (never delays chat!)
        if (replyChoicesEnabled) {
          fetch('/api/chat-alternatives', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: altsController.signal,
            body: JSON.stringify({
              ...payloadBody,
              replyLanguageMode: replyLang,
              detectedHint: confirmedUserLang,
              primaryReply: finalReply,
            }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((altData: { alternatives?: Array<{ reply?: string; mood?: CharacterMood; toneTag?: string }> } | null) => {
              if (!altData?.alternatives?.length) return;
              const extraAlts: ReplyChoiceOption[] = altData.alternatives
                .filter((a) => typeof a?.reply === 'string' && a.reply.trim().length > 0)
                .map((a) => ({
                  content: a.reply!.trim(),
                  language: replyLang,
                  mood: a.mood ?? nextMood,
                  toneTag: a.toneTag,
                }));
              if (extraAlts.length === 0) return;

              const combined: ReplyChoiceOption[] = [
                {
                  content: finalReply,
                  language: replyLang,
                  mood: nextMood,
                  toneTag: getMoodLabel(nextMood, uiLanguage),
                },
                ...extraAlts,
              ];
              setSwipeHistory((prev) => ({ ...prev, [targetAssistantId]: combined }));
              setSwipeIndex((prev) => ({ ...prev, [targetAssistantId]: 0 }));
              updateConversation(char.id, (prev) => ({
                ...prev,
                messages: prev.messages.map((m) =>
                  m.id === targetAssistantId ? { ...m, alternatives: combined } : m
                ),
              }));
            })
            .catch(() => {});
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.errorGeneric;
      setErrorMessage(msg);
      setLastFailedPrompt(text);
    } finally {
      setStreamingMsgId(null);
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

  function handleSelectReplyIndex(messageId: string, nextIdx: number, sourceAlts?: SwipeAlternative[]) {
    const alts = sourceAlts ?? swipeHistory[messageId] ?? [];
    if (alts.length === 0) return;
    const safeIdx = ((nextIdx % alts.length) + alts.length) % alts.length;
    const chosen = alts[safeIdx];
    if (!swipeHistory[messageId]) {
      setSwipeHistory((prev) => ({ ...prev, [messageId]: alts }));
    }
    setSwipeIndex((prev) => ({ ...prev, [messageId]: safeIdx }));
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

  function handleSwipeSelect(messageId: string, delta: number, sourceAlts?: SwipeAlternative[]) {
    const alts = sourceAlts ?? swipeHistory[messageId] ?? [];
    if (alts.length <= 1) return;
    const curr = swipeIndex[messageId] ?? 0;
    handleSelectReplyIndex(messageId, curr + delta, alts);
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
    <div className="flex h-full flex-col bg-[#0E0A18]">
      <div className="flex items-center justify-between border-b border-purple-500/20 px-4 py-3">
        <span className="text-xs font-semibold text-white">{launch.savedChatsTab}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setEditingCharacter(null);
              setShowCreateModal(true);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-600/25 text-purple-200 transition-colors hover:bg-purple-600 hover:text-white"
            title={t.createCharacterButton}
            aria-label={t.createCharacterButton}
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowSidebarMobile(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A79EC7] hover:bg-purple-500/15 md:hidden"
            aria-label={t.cancelButton}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Quick Switch to Google Chat Workspace */}
      <div className="border-b border-purple-500/15 px-2.5 pt-2.5 pb-2">
        <button
          type="button"
          onClick={() => {
            setShowSidebarMobile(false);
            setActiveView('googleChat');
          }}
          className="mb-2 flex w-full items-center justify-between rounded-xl border border-purple-500/25 bg-[#160F29] px-3 py-2 text-xs font-medium text-purple-100 transition-colors hover:border-purple-400/55 hover:bg-purple-600/25"
        >
          <span className="inline-flex items-center gap-2">
            <MessagesSquare className="h-3.5 w-3.5 text-purple-300" />
            <span>{launch.workspaceChatsTab}</span>
          </span>
          <span className="text-[10.5px] text-purple-300">Chai</span>
        </button>

        {/* Sidebar Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-purple-300/60 start-2.5" />
          <input
            type="text"
            dir="auto"
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder={extra.searchCharactersPlaceholder}
            className="h-8 w-full rounded-xl border border-purple-500/20 bg-[#07060B] ps-8 pe-7 text-xs text-white placeholder:text-[#7D749E] outline-none focus:border-purple-400"
          />
          {sidebarQuery ? (
            <button
              type="button"
              onClick={() => setSidebarQuery('')}
              aria-label={u.clearSearchLabel}
              className="absolute top-1/2 -translate-y-1/2 rounded p-0.5 text-[#9B93B8] hover:text-white end-1.5"
            >
              <X className="h-3 w-3" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Compact Vibe Filter Strip */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-purple-500/15 px-2.5 py-2">
        {SIDEBAR_FILTERS.map((cat) => {
          const active = sidebarFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSidebarFilter(cat)}
              className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white'
                  : 'text-[#A79EC7] hover:bg-purple-500/15 hover:text-white'
              }`}
            >
              {getCategoryLabel(cat, uiLanguage)}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {filteredSidebarCharacters.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-[#9B93B8]">
            {extra.noCharactersMatch}
          </div>
        ) : null}
        {filteredSidebarCharacters.map((char) => {
          const isSelected = char.id === activeCharacter.id;
          const conv = conversations[char.id];
          const msgCount = conv?.messages.length ?? 0;
          const lastMsg = conv?.messages[msgCount - 1];

          return (
            <button
              key={char.id}
              type="button"
              onClick={() => selectCharacter(char.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-start transition-colors ${
                isSelected
                  ? 'bg-purple-600/25 ring-1 ring-purple-400/40'
                  : 'hover:bg-purple-500/10'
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
                  <span className="text-[10px] text-purple-300/80 shrink-0 tabular-nums">
                    {msgCount > 1 ? `${msgCount}` : getUniverseLabel(char.universe, uiLanguage)}
                  </span>
                </div>
                <p
                  dir={lastMsg?.dir ?? uiMeta.dir}
                  className="mt-0.5 truncate text-xs text-[#A79EC7]"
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
    <div className="flex min-h-[100dvh] flex-col bg-[#07060B] text-[#F5F3FF] overflow-x-clip">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenCreateCharacter={() => {
          setEditingCharacter(null);
          setShowCreateModal(true);
        }}
        onShowWelcome={() => setShowWelcomeCover(true)}
        uiLanguage={uiLanguage}
        user={currentUser}
      />

      {activeView === 'home' || activeView === 'favorites' ? (
        <HomeLoungeView
          mode={activeView === 'favorites' ? 'favorites' : 'home'}
          characters={allCharacters}
          conversations={conversations}
          favoriteIds={favoriteIds}
          uiLanguage={uiLanguage}
          user={currentUser}
          onSelectCharacter={selectCharacter}
          onToggleFavorite={handleToggleFavorite}
          onOpenCreateCharacter={() => {
            setEditingCharacter(null);
            setShowCreateModal(true);
          }}
          onOpenSearch={() => setActiveView('search')}
          onOpenChats={() => setActiveView('chats')}
          onOpenAccount={() => setActiveView('account')}
          onBrowseAllCharacters={() => setActiveView('characters')}
        />
      ) : activeView === 'chats' ? (
        <ChatsListView
          characters={allCharacters}
          conversations={conversations}
          activeCharacterId={activeCharacter.id}
          uiLanguage={uiLanguage}
          onSelectCharacter={selectCharacter}
          onOpenCreateCharacter={() => {
            setEditingCharacter(null);
            setShowCreateModal(true);
          }}
          onOpenGoogleChat={() => setActiveView('googleChat')}
        />
      ) : activeView === 'characters' ? (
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
          onShowWelcome={() => setShowWelcomeCover(true)}
        />
      ) : activeView === 'search' ? (
        <SearchView
          characters={allCharacters}
          conversations={conversations}
          uiLanguage={uiLanguage}
          onSelectCharacter={selectCharacter}
          onEditCharacter={(char) => {
            setEditingCharacter(char);
            setShowCreateModal(true);
          }}
        />
      ) : activeView === 'account' ? (
        <AccountView
          uiLanguage={uiLanguage}
          onChangeUiLanguage={handleChangeUiLanguage}
          user={currentUser}
          authLoading={authLoading}
          onSignIn={handleGoogleSignIn}
          onSignOut={handleGoogleSignOut}
          readingScale={readingScale}
          onChangeReadingScale={handleChangeReadingScale}
          ageTier={ageTier}
          onChangeAgeTier={handleChangeAgeTier}
          chatBackdropEnabled={chatBackdropEnabled}
          onToggleBackdrop={handleToggleBackdrop}
          replyChoicesEnabled={replyChoicesEnabled}
          onToggleReplyChoices={() => setReplyChoicesEnabled((prev) => !prev)}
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
          onOpenGoogleChat={() => setActiveView('googleChat')}
          personasCount={userPersonas.length}
          onOpenPersonas={() => {
            setOpenPersonaEditorDirectly(false);
            setShowPersonaModal(true);
          }}
        />
      ) : activeView === 'googleChat' ? (
        <GoogleChatView
          uiLanguage={uiLanguage}
          user={currentUser}
          accessToken={googleChatToken}
          onTokenChange={(nextToken, signedInUser) => {
            setGoogleChatToken(nextToken);
            if (signedInUser) {
              setCurrentUser(signedInUser);
            }
          }}
        />
      ) : (
        <div className="flex h-[calc(100dvh-116px)] w-full overflow-hidden">
          {/* Desktop Start Sidebar */}
          <div className="hidden w-[276px] shrink-0 border-e border-purple-500/20 md:block">
            {sidebarList}
          </div>

          {/* Mobile Sidebar Drawer */}
          {showSidebarMobile ? (
            <div className="fixed inset-0 z-40 flex md:hidden">
              <div className="w-[290px] max-w-[85vw] shadow-2xl">{sidebarList}</div>
              <button
                type="button"
                aria-label={t.cancelButton}
                className="flex-1 bg-black/70"
                onClick={() => setShowSidebarMobile(false)}
              />
            </div>
          ) : null}

          {/* Main Atmospheric Nocturnal Parlor Conversation Canvas */}
          <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#07060B]">
            {/* Ambient Nocturnal Library Parlor Room + Character Portrait Aura */}
            {chatBackdropEnabled ? (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <img
                  src={PARLOR_BACKDROP_URL}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-105 object-cover object-[50%_46%] opacity-[0.26]"
                />
                {activeCharacter.avatarUrl ? (
                  <img
                    src={activeCharacter.avatarUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full scale-110 object-cover opacity-[0.16] blur-[24px] transition-opacity duration-500"
                    style={{
                      objectPosition: `50% ${
                        typeof activeCharacter.imageFocus === 'number'
                          ? activeCharacter.imageFocus
                          : 15
                      }%`,
                    }}
                  />
                ) : null}
                <div className="absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-[#07060B] via-[#07060B]/75 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-[32%] bg-gradient-to-t from-[#07060B] via-[#07060B]/85 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#07060B]/55 via-[#0E091B]/65 to-[#07060B]/92" />
              </div>
            ) : null}

            {/* Subtle dynamic mood wash tinted by purple & character vibe */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-[0.22] transition-colors duration-500"
              style={{
                background: `radial-gradient(ellipse at 50% 0%, #7C3AED, transparent 70%)`,
              }}
            />

            {/* Conversation Header Strip */}
            <div className="relative z-10 flex items-center justify-between gap-2 border-b border-purple-500/20 bg-[#0A0714]/85 px-3 py-2 backdrop-blur-md md:px-6 md:py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveView('chats')}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-purple-500/20 bg-[#140F24] text-[#D8D2F0] transition-colors hover:border-purple-400/50 hover:text-white"
                  aria-label={launch.savedChatsTab}
                >
                  {uiMeta.dir === 'rtl' ? (
                    <ArrowRight className="h-4.5 w-4.5" />
                  ) : (
                    <ArrowLeft className="h-4.5 w-4.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSidebarMobile(true)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#B4AED0] hover:bg-purple-500/15 hover:text-white md:hidden"
                  aria-label={t.conversationsSidebarTitle}
                >
                  <Menu className="h-5 w-5" />
                </button>
                <CharacterAvatar character={activeCharacter} size="sm" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="truncate text-sm font-semibold text-white">
                      {activeCharacter.name}
                    </h1>
                    {currentMoodLabel ? (
                      <>
                        <span className="text-xs text-purple-400/50" aria-hidden="true">
                          ·
                        </span>
                        <span className="truncate text-xs text-purple-200/90">
                          {extra.moodPrefix} {currentMoodLabel}
                        </span>
                      </>
                    ) : null}
                    <span className="text-xs text-purple-400/50" aria-hidden="true">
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
                          : 'bg-purple-500/20 text-purple-200 hover:bg-purple-500/30'
                      }`}
                    >
                      {ageTier === 'adult18'
                        ? AGE_MODE_LABELS[uiLanguage].badgeAdult
                        : AGE_MODE_LABELS[uiLanguage].badgeStandard}
                    </button>
                  </div>
                  <p className="truncate text-xs text-[#9B93B8]">
                    {activeCharacter.origin[uiLanguage]}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label className="flex items-center gap-2 rounded-xl border border-purple-500/25 bg-[#130E22] px-2.5 py-1.5 text-xs text-purple-100">
                  <Languages className="h-3.5 w-3.5 text-purple-300 shrink-0" />
                  <select
                    aria-label={t.replyLanguageLabel}
                    value={activeConversation.replyLanguageMode}
                    onChange={(e) => handleChangeReplyMode(e.target.value as ReplyLanguageMode)}
                    className="bg-transparent text-xs font-medium text-white outline-none"
                  >
                    <option value="auto" className="bg-[#100C1C] text-white">
                      {t.autoDetectLabel}
                    </option>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code} className="bg-[#100C1C] text-white">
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
                  className="flex h-9 items-center gap-1.5 rounded-xl border border-purple-500/25 bg-[#130E22] px-3 text-xs font-medium text-purple-100 transition-colors hover:border-purple-400/50 hover:bg-purple-600/20 whitespace-nowrap shrink-0"
                >
                  <PanelRightOpen className="h-3.5 w-3.5 text-purple-300" />
                  <span className="hidden sm:inline">
                    {showContextDesktop ? t.hideContextButton : t.showContextButton}
                  </span>
                </button>
              </div>
            </div>

            {/* Messages Stream */}
            <div
              ref={messagesScrollRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
                setShowScrollToBottom(distFromBottom > 160);
              }}
              className="relative z-10 flex-1 overflow-y-auto px-4 py-6 md:px-8"
            >
              <div className="mx-auto max-w-3xl space-y-5">
                {/* Opening Scene & Backstory Card */}
                <div className="rounded-2xl border border-purple-500/20 bg-[#120D22]/85 px-4 py-3 text-xs leading-relaxed text-[#D7D2EE] backdrop-blur-sm">
                  <div className="mb-1 flex items-center gap-2 text-[11px] font-medium text-purple-200">
                    <span>{SCENARIO_UI_LABELS[uiLanguage].sceneBannerLabel}</span>
                    <span className="text-purple-400/50" aria-hidden="true">·</span>
                    <span>{getUniverseLabel(activeCharacter.universe, uiLanguage)}</span>
                    <span className="text-purple-400/50" aria-hidden="true">·</span>
                    <span>{getCategoryLabel(activeCharacter.category, uiLanguage)}</span>
                  </div>
                  <p>{activeCharacter.scenario[uiLanguage]}</p>
                </div>

                {activeConversation.messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isStreamingThis = msg.id === streamingMsgId;
                  const msgLangMeta = getLanguageMeta(msg.language);
                  const nuance = msg.nuances?.[uiLanguage];
                  const isMeaningOpen = Boolean(openMeaningIds[msg.id]);
                  const isMeaningLoading = Boolean(loadingMeaningIds[msg.id]);
                  const isLastAssistant = !isUser && lastAssistantMessage?.id === msg.id;
                  const alts: SwipeAlternative[] =
                    swipeHistory[msg.id] ?? (msg.alternatives ?? []);
                  const currentAltIdx = swipeIndex[msg.id] ?? 0;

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
                          className={`w-full rounded-2xl px-4 py-3.5 backdrop-blur-md ${
                            isUser
                              ? 'bg-gradient-to-r from-[#6D28D9]/95 to-[#7C3AED]/95 text-white shadow-[0_8px_24px_rgba(109,40,217,0.3)]'
                              : 'border border-purple-400/25 bg-[#120D22]/85 text-[#F5F3FF] shadow-[0_8px_28px_rgba(0,0,0,0.4)]'
                          }`}
                        >
                          <RichMessageText
                            text={msg.content}
                            language={msg.language}
                            dir={msg.dir}
                            isUser={isUser}
                            scale={readingScale}
                          />
                          {isStreamingThis ? (
                            <span
                              className="ms-1.5 inline-block h-3.5 w-1.5 animate-pulse rounded-sm bg-purple-400 align-middle"
                              aria-hidden="true"
                            />
                          ) : null}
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
                        {!isStreamingThis ? (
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
                                    <span className="inline-flex items-center gap-1 text-purple-200 tabular-nums">
                                      <button
                                        type="button"
                                        onClick={() => handleSwipeSelect(msg.id, -1, alts)}
                                        className="rounded p-0.5 hover:bg-purple-500/20 hover:text-white"
                                        aria-label="Previous reply"
                                      >
                                        <ChevronLeft className="h-3 w-3" />
                                      </button>
                                      <span>
                                        {currentAltIdx + 1}/{alts.length}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => handleSwipeSelect(msg.id, 1, alts)}
                                        className="rounded p-0.5 hover:bg-purple-500/20 hover:text-white"
                                        aria-label="Next reply"
                                      >
                                        <ChevronRight className="h-3 w-3" />
                                      </button>
                                    </span>
                                  ) : null}
                                  <button
                                    type="button"
                                    onClick={handleRerollLastReply}
                                    className="inline-flex items-center gap-1 text-purple-200 hover:text-white transition-colors"
                                  >
                                    <RefreshCw className="h-3 w-3" />
                                    <span>{extra.regenerateReply}</span>
                                  </button>
                                </>
                              ) : null}
                            </>
                          ) : null}
                        </div>
                        ) : null}

                        {/* Direct Interactive Reply Choice Cards */}
                        {!isStreamingThis && isLastAssistant && replyChoicesEnabled && alts.length > 1 ? (
                          <div className="mt-2.5 w-full space-y-1.5 rounded-2xl border border-purple-500/25 bg-[#0E0A18]/90 p-2.5 backdrop-blur-md">
                            <div className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-purple-300">
                              <Sparkles className="h-3 w-3" />
                              <span>{launch.chooseReplyHeading}</span>
                            </div>
                            <div className="grid grid-cols-1 gap-1.5">
                              {alts.map((choice, idx) => {
                                const isChosen = idx === currentAltIdx;
                                const toneDisplay =
                                  choice.toneTag ||
                                  getMoodLabel(choice.mood, uiLanguage) ||
                                  `#${idx + 1}`;
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    dir={getDirectionForLanguage(choice.language)}
                                    onClick={() => handleSelectReplyIndex(msg.id, idx, alts)}
                                    className={`flex w-full flex-col gap-1 rounded-xl border px-3 py-2 text-start transition-all ${
                                      isChosen
                                        ? 'border-purple-400 bg-purple-600/25 text-white'
                                        : 'border-purple-500/15 bg-[#150F26]/75 text-purple-100/80 hover:border-purple-400/45 hover:text-white'
                                    }`}
                                  >
                                    <div className="flex w-full items-center justify-between gap-2 text-[10.5px] font-semibold">
                                      <span className="text-purple-300">{toneDisplay}</span>
                                      <span className="text-purple-200/80">
                                        {isChosen ? launch.chooseReplySelected : launch.useReplyButton}
                                      </span>
                                    </div>
                                    <span className="line-clamp-2 text-xs leading-relaxed">
                                      {choice.content.replace(/\*/g, '')}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}

                {/* Suggested Banter Starters */}
                {activeConversation.messages.length <= 1 && !isSending ? (
                  <div className="pt-2">
                    <div className="mb-2 text-xs font-medium text-[#9B93B8]">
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
                          className="rounded-xl border border-purple-500/25 bg-[#130E22]/90 px-3.5 py-2 text-start text-xs leading-relaxed text-purple-100 transition-colors hover:border-purple-400/60 hover:bg-purple-600/25 hover:text-white"
                        >
                          {starter}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Expressive Composing State (hidden once live text begins streaming) */}
                {isSending && !streamingMsgId ? (
                  <div className="flex items-center gap-3">
                    <CharacterAvatar character={activeCharacter} size="xs" />
                    <div className="rounded-2xl border border-purple-500/25 bg-[#120D22] px-4 py-3 text-xs text-purple-200">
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

              {showScrollToBottom ? (
                <button
                  type="button"
                  onClick={() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  aria-label="Scroll to latest message"
                  className="sticky bottom-2 ms-auto flex h-9 w-9 items-center justify-center rounded-full border border-purple-400/35 bg-[#150F26]/90 text-purple-200 shadow-lg backdrop-blur-md transition-all hover:border-purple-400 hover:text-white"
                >
                  <ChevronsDown className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            {/* Interactive Composer & Vibe Reactions */}
            <div className="relative z-10 border-t border-purple-500/20 bg-[#0A0714]/95 px-3 pb-3 pt-2.5 backdrop-blur-md md:px-8 md:pb-3.5 md:pt-3">
              <div className="mx-auto max-w-3xl">
                {/* Action helpers + One-click Vibe Pokes + Live Language Detection */}
                <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                    <button
                      type="button"
                      onClick={() => wrapSelectionInComposer('*', '*')}
                      className="min-h-[34px] rounded-lg bg-purple-500/15 px-2.5 py-1 font-medium text-purple-100 transition-colors hover:bg-purple-500/30 hover:text-white whitespace-nowrap shrink-0"
                    >
                      {extra.insertAction}
                    </button>
                    <button
                      type="button"
                      onClick={() => wrapSelectionInComposer('"', '"')}
                      className="min-h-[34px] rounded-lg bg-purple-500/15 px-2.5 py-1 font-medium text-purple-100 transition-colors hover:bg-purple-500/30 hover:text-white whitespace-nowrap shrink-0"
                    >
                      {extra.insertDialogue}
                    </button>
                    {extra.vibeReactions.map((rx) => (
                      <button
                        key={rx.id}
                        type="button"
                        disabled={isSending}
                        onClick={() => sendMessage(rx.prompt)}
                        className="min-h-[34px] rounded-lg border border-purple-500/20 bg-[#130E22] px-2.5 py-1 font-medium text-[#B4AED0] transition-colors hover:border-purple-400/50 hover:text-white disabled:opacity-40 whitespace-nowrap shrink-0"
                      >
                        {rx.label}
                      </button>
                    ))}
                  </div>

                  {/* Live real-time auto-detection readout */}
                  <div className="flex items-center gap-1.5 text-[#9B93B8]">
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

                {/* Auto-expanding Input Box with Circular User Persona Avatar & Round Send Button */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage(draft);
                  }}
                  className={`flex items-end gap-2 border border-purple-500/25 bg-[#110C1E] p-1.5 transition-[border-radius,border-color] duration-150 focus-within:border-purple-400 ${
                    isComposerMultiline ? 'rounded-[26px]' : 'rounded-full'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setOpenPersonaEditorDirectly(false);
                      setShowPersonaModal(true);
                    }}
                    title={
                      activeChatPersona
                        ? `${personaLabels.modalTitle}: ${activeChatPersona.name}`
                        : personaLabels.modalTitle
                    }
                    aria-label={personaLabels.modalTitle}
                    className="relative mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-purple-400/35 bg-[#1C1433] text-purple-200 transition-all hover:border-purple-400 hover:brightness-110"
                  >
                    {activeChatPersona?.avatarUrl ? (
                      <img
                        src={activeChatPersona.avatarUrl}
                        alt={activeChatPersona.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <User className="h-4.5 w-4.5 text-purple-300" />
                    )}
                    {activeChatPersona ? (
                      <span
                        className="absolute bottom-0 end-0 h-2.5 w-2.5 rounded-full border border-[#110C1E] bg-emerald-400"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>

                  <textarea
                    ref={textareaRef}
                    rows={1}
                    dir={inputDir}
                    data-script={inputScript}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      const isTouchPrimary =
                        typeof window !== 'undefined' &&
                        window.matchMedia?.('(pointer: coarse)').matches;
                      if (!isTouchPrimary && e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage(draft);
                      }
                    }}
                    placeholder={t.composerPlaceholder}
                    className={`min-h-[44px] max-h-[260px] flex-1 resize-none bg-transparent px-2 py-2.5 text-[15px] leading-relaxed text-white outline-none placeholder:text-[#7D749E] ${
                      isComposerOverflow ? 'overflow-y-auto' : 'overflow-y-hidden'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || isSending}
                    className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-xs font-semibold text-white shadow-[0_0_16px_rgba(124,58,237,0.4)] transition-all hover:brightness-110 disabled:opacity-35 sm:w-auto sm:px-4 whitespace-nowrap"
                    aria-label={t.sendButton}
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">{t.sendButton}</span>
                  </button>
                </form>
              </div>
            </div>
          </main>

          {/* Desktop Context & Identity Drawer */}
          {showContextDesktop ? (
            <div className="hidden w-[308px] shrink-0 border-s border-purple-500/20 lg:block">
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

      {showPersonaModal ? (
        <PersonaModal
          uiLanguage={uiLanguage}
          personas={userPersonas}
          activePersonaId={activeConversation.userPersonaId}
          initialOpenEditor={openPersonaEditorDirectly}
          onClose={() => setShowPersonaModal(false)}
          onSelectForChat={handleSelectChatPersona}
          onSavePersona={handleSavePersonaProfile}
          onDeletePersona={handleDeletePersonaProfile}
        />
      ) : null}

      {showWelcomeCover ? (
        <WelcomeCover
          uiLanguage={uiLanguage}
          featuredCharacters={featuredCharacters}
          onEnter={() => setShowWelcomeCover(false)}
          onStartCharacter={(charId) => {
            selectCharacter(charId);
            setShowWelcomeCover(false);
          }}
          onOpenCreateCharacter={() => {
            setEditingCharacter(null);
            setShowCreateModal(true);
          }}
        />
      ) : null}

      <OfflineIndicator uiLanguage={uiLanguage} />
    </div>
  );
}
