import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type {
  AgeTier,
  CharacterCategory,
  CharacterMood,
  CharacterProfile,
  CharacterUniverse,
  CharacterVisibility,
  ChatMessage,
  ConversationRecord,
  NarrativeStyle,
  ReadingScale,
  ReplyLanguageMode,
  SupportedLanguage,
} from '../types/novera';
import { db, handleFirestoreError, OperationType, type FirebaseUser } from './firebase';

const LOCAL_IMG_PREFIX = 'novera_local_avatar_';

export function saveLocalAvatar(characterId: string, dataUrl: string): void {
  try {
    localStorage.setItem(`${LOCAL_IMG_PREFIX}${characterId}`, dataUrl);
  } catch {
    // Ignore storage quota errors quietly
  }
}

export function getLocalAvatar(characterId: string): string | null {
  try {
    return localStorage.getItem(`${LOCAL_IMG_PREFIX}${characterId}`);
  } catch {
    return null;
  }
}

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export function isStorableRemoteAvatar(url?: string): boolean {
  if (!url) return false;
  if (url.startsWith('data:')) return false;
  return url.length <= 1000;
}

export interface CloudUserPrefs {
  uiLanguage: SupportedLanguage;
  readingScale: ReadingScale;
  chatBackdropEnabled: boolean;
  ageTier: AgeTier;
}

export async function syncUserAccountOnSignIn(
  user: FirebaseUser,
  prefs: CloudUserPrefs
): Promise<Partial<CloudUserPrefs>> {
  const userPath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/account`;
  let mergedPrefs: Partial<CloudUserPrefs> = {};

  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      mergedPrefs = {
        uiLanguage: data.uiLanguage as SupportedLanguage,
        readingScale: data.readingScale as ReadingScale,
        chatBackdropEnabled:
          typeof data.chatBackdropEnabled === 'boolean' ? data.chatBackdropEnabled : true,
        ageTier: data.ageTier === 'adult18' ? 'adult18' : 'standard',
      };
      await updateDoc(userRef, {
        displayName: (user.displayName || 'NOVERA User').slice(0, 80),
        photoURL: (user.photoURL || '').slice(0, 500),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: (user.displayName || 'NOVERA User').slice(0, 80),
        photoURL: (user.photoURL || '').slice(0, 500),
        uiLanguage: prefs.uiLanguage,
        readingScale: prefs.readingScale,
        chatBackdropEnabled: prefs.chatBackdropEnabled,
        ageTier: prefs.ageTier,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  try {
    const privRef = doc(db, 'users', user.uid, 'private', 'account');
    await setDoc(privRef, {
      uid: user.uid,
      email: (user.email || '').slice(0, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, privatePath);
  }

  return mergedPrefs;
}

export async function saveUserPrefsToCloud(
  userId: string,
  prefs: CloudUserPrefs
): Promise<void> {
  const userPath = `users/${userId}`;
  try {
    await updateDoc(doc(db, 'users', userId), {
      uiLanguage: prefs.uiLanguage,
      readingScale: prefs.readingScale,
      chatBackdropEnabled: prefs.chatBackdropEnabled,
      ageTier: prefs.ageTier,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

function docToCharacterProfile(data: Record<string, unknown>, uiLang: SupportedLanguage): CharacterProfile {
  const id = String(data.id ?? '');
  const rawAvatar = typeof data.avatarUrl === 'string' && data.avatarUrl ? data.avatarUrl : undefined;
  const avatarUrl = rawAvatar || getLocalAvatar(id) || undefined;
  const localized = (val: string) => ({
    ar: val,
    en: val,
    fr: val,
    es: val,
    ko: val,
    ja: val,
    zh: val,
  });

  const name = String(data.name ?? 'Character');
  const greeting = String(data.greeting ?? `*${name}* "Hey."`);
  const originText = String(data.origin ?? '');
  const roleText = String(data.role ?? '');
  const scenarioText = String(data.scenario ?? '');
  const personalityText = String(data.personality ?? '');
  const backstoryText = typeof data.backstory === 'string' ? data.backstory : '';
  const speechStyleText = typeof data.speechStyle === 'string' ? data.speechStyle : '';
  const category = (data.category as CharacterCategory) || 'custom';
  const universe = (data.universe as CharacterUniverse) || 'realistic';
  const visibility = (data.visibility as CharacterVisibility) || 'public';

  return {
    id,
    name,
    category,
    universe,
    visibility,
    origin: localized(originText || `${universe} · ${category}`),
    role: localized(roleText),
    scenario: localized(scenarioText),
    personality: localized(personalityText),
    ...(backstoryText ? { backstory: localized(backstoryText) } : {}),
    ...(speechStyleText ? { speechStyle: localized(speechStyleText) } : {}),
    voicePrompt: String(data.voicePrompt ?? ''),
    traits: [localized(universe), localized(category)],
    avatarUrl,
    imageFocus: typeof data.imageFocus === 'number' ? data.imageFocus : 15,
    accentColor: String(data.accentColor ?? '#7C3AED'),
    greetings: localized(greeting),
    starters: {
      ar: ['*أتقدّم خطوةً في المشهد* "تحدّث الآن… ما الذي يجري هنا؟"'],
      en: ['*Steps into the scene* "Alright, talk—what is going on?"'],
      fr: ['"Alors, dis-moi ce qui se passe ici ?"'],
      es: ['"Bueno, dime qué está pasando aquí."'],
      ko: ['"여기서 무슨 일인지 말해봐."'],
      ja: ['"ここで何が起きてるの？"'],
      zh: ['"说说看这儿到底怎么回事？"'],
    },
    isCustom: true,
    ...(typeof data.ownerId === 'string' && uiLang ? {} : {}),
  };
}

export async function loadCloudCharacters(
  currentUserId: string | null,
  uiLang: SupportedLanguage
): Promise<Array<{ profile: CharacterProfile; ownerId: string }>> {
  const results = new Map<string, { profile: CharacterProfile; ownerId: string }>();

  try {
    const pubQ = query(
      collection(db, 'characters'),
      where('visibility', '==', 'public'),
      limit(60)
    );
    const pubSnap = await getDocs(pubQ);
    pubSnap.forEach((d) => {
      const data = d.data() as Record<string, unknown>;
      const profile = docToCharacterProfile({ ...data, id: d.id }, uiLang);
      results.set(d.id, { profile, ownerId: String(data.ownerId ?? '') });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'characters');
  }

  if (currentUserId) {
    try {
      const myQ = query(
        collection(db, 'characters'),
        where('ownerId', '==', currentUserId),
        limit(60)
      );
      const mySnap = await getDocs(myQ);
      mySnap.forEach((d) => {
        const data = d.data() as Record<string, unknown>;
        const profile = docToCharacterProfile({ ...data, id: d.id }, uiLang);
        results.set(d.id, { profile, ownerId: String(data.ownerId ?? '') });
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'characters');
    }
  }

  return Array.from(results.values());
}

export async function saveCharacterToCloud(
  userId: string,
  char: CharacterProfile,
  uiLang: SupportedLanguage,
  isNew: boolean
): Promise<void> {
  const safeId = sanitizeId(char.id);
  const path = `characters/${safeId}`;
  const rawAvatar = char.avatarUrl ?? '';

  if (rawAvatar.startsWith('data:')) {
    saveLocalAvatar(safeId, rawAvatar);
  }
  const avatarUrl = isStorableRemoteAvatar(rawAvatar) ? rawAvatar : '';

  const payloadBase = {
    name: char.name.trim().slice(0, 80),
    category: char.category,
    universe: char.universe,
    visibility: (char.visibility ?? 'public') as CharacterVisibility,
    origin: (char.origin[uiLang] ?? char.origin.en ?? '').slice(0, 120),
    role: (char.role[uiLang] ?? char.role.en ?? '').slice(0, 300),
    scenario: (char.scenario[uiLang] ?? char.scenario.en ?? '').slice(0, 2500),
    personality: (char.personality[uiLang] ?? char.personality.en ?? '').slice(0, 1500),
    backstory: (char.backstory?.[uiLang] ?? char.backstory?.en ?? '').slice(0, 1500),
    speechStyle: (char.speechStyle?.[uiLang] ?? char.speechStyle?.en ?? '').slice(0, 1500),
    greeting: (char.greetings[uiLang] ?? char.greetings.en ?? '').slice(0, 1500),
    voicePrompt: (char.voicePrompt ?? '').slice(0, 4000),
    avatarUrl,
    imageFocus:
      typeof char.imageFocus === 'number'
        ? Math.max(0, Math.min(100, Math.round(char.imageFocus)))
        : 15,
    accentColor: (char.accentColor || '#7C3AED').slice(0, 20),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'characters', safeId);
    if (isNew) {
      await setDoc(ref, {
        ...payloadBase,
        id: safeId,
        ownerId: userId,
        createdAt: serverTimestamp(),
      });
    } else {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, payloadBase);
      } else {
        await setDoc(ref, {
          ...payloadBase,
          id: safeId,
          ownerId: userId,
          createdAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCharacterFromCloud(characterId: string): Promise<void> {
  const safeId = sanitizeId(characterId);
  const path = `characters/${safeId}`;
  try {
    await deleteDoc(doc(db, 'characters', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveConversationMetaToCloud(
  userId: string,
  conv: ConversationRecord
): Promise<void> {
  const safeCharId = sanitizeId(conv.characterId);
  const path = `users/${userId}/conversations/${safeCharId}`;
  const ref = doc(db, 'users', userId, 'conversations', safeCharId);
  const payload = {
    ownerId: userId,
    characterId: safeCharId,
    replyLanguageMode: conv.replyLanguageMode as ReplyLanguageMode,
    narrativeStyle: conv.narrativeStyle as NarrativeStyle,
    lastDetectedLanguage: conv.lastDetectedLanguage as SupportedLanguage,
    currentMood: (conv.currentMood ?? 'calm') as CharacterMood,
    memoryNotes: (conv.memoryNotes ?? '').slice(0, 5000),
    userPersona: (conv.userPersona ?? '').slice(0, 1000),
    lastSummarizedCount:
      typeof conv.lastSummarizedCount === 'number' ? conv.lastSummarizedCount : 0,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveMessageToCloud(
  userId: string,
  characterId: string,
  message: ChatMessage
): Promise<void> {
  const safeCharId = sanitizeId(characterId);
  const safeMsgId = sanitizeId(message.id);
  const path = `users/${userId}/conversations/${safeCharId}/messages/${safeMsgId}`;
  const ref = doc(db, 'users', userId, 'conversations', safeCharId, 'messages', safeMsgId);

  try {
    await setDoc(ref, {
      id: safeMsgId,
      ownerId: userId,
      characterId: safeCharId,
      role: message.role,
      content: message.content.slice(0, 6000),
      language: message.language,
      dir: message.dir,
      mood: (message.mood ?? 'calm') as CharacterMood,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function loadUserConversationsFromCloud(
  userId: string
): Promise<Record<string, ConversationRecord>> {
  const result: Record<string, ConversationRecord> = {};
  const convPath = `users/${userId}/conversations`;

  try {
    const convSnap = await getDocs(
      query(collection(db, convPath), where('ownerId', '==', userId), limit(50))
    );
    for (const d of convSnap.docs) {
      const data = d.data();
      const charId = String(data.characterId ?? d.id);
      const msgPath = `users/${userId}/conversations/${charId}/messages`;
      let messages: ChatMessage[] = [];
      try {
        const msgSnap = await getDocs(
          query(collection(db, msgPath), orderBy('createdAt', 'desc'), limit(80))
        );
        messages = msgSnap.docs
          .map((m) => {
            const md = m.data();
            const ts = md.createdAt as Timestamp | undefined;
            return {
              id: String(md.id ?? m.id),
              role: (md.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
              content: String(md.content ?? ''),
              createdAt: ts?.toDate ? ts.toDate().toISOString() : new Date().toISOString(),
              language: (md.language as SupportedLanguage) || 'ar',
              dir: (md.dir === 'rtl' ? 'rtl' : 'ltr') as 'rtl' | 'ltr',
              mood: (md.mood as CharacterMood) || 'calm',
            };
          })
          .reverse();
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, msgPath);
      }

      const updTs = data.updatedAt as Timestamp | undefined;
      result[charId] = {
        id: `conv_${charId}`,
        characterId: charId,
        replyLanguageMode: (data.replyLanguageMode as ReplyLanguageMode) || 'auto',
        narrativeStyle: (data.narrativeStyle as NarrativeStyle) || 'story',
        lastDetectedLanguage: (data.lastDetectedLanguage as SupportedLanguage) || 'ar',
        currentMood: (data.currentMood as CharacterMood) || 'calm',
        memoryNotes: String(data.memoryNotes ?? ''),
        userPersona: String(data.userPersona ?? ''),
        lastSummarizedCount:
          typeof data.lastSummarizedCount === 'number' ? data.lastSummarizedCount : 0,
        messages,
        updatedAt: updTs?.toDate ? updTs.toDate().toISOString() : new Date().toISOString(),
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, convPath);
  }

  return result;
}

export async function clearConversationMessagesInCloud(
  userId: string,
  characterId: string
): Promise<void> {
  const safeCharId = sanitizeId(characterId);
  const msgPath = `users/${userId}/conversations/${safeCharId}/messages`;
  try {
    const snap = await getDocs(
      query(collection(db, msgPath), where('ownerId', '==', userId), limit(200))
    );
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, msgPath);
  }
}
