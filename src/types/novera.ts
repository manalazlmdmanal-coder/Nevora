export type SupportedLanguage = 'ar' | 'en' | 'fr' | 'es' | 'ko' | 'ja' | 'zh';

export type ReplyLanguageMode = 'auto' | SupportedLanguage;

export type TextDirection = 'rtl' | 'ltr';

export interface LanguageMetadata {
  code: SupportedLanguage;
  nativeName: string;
  shortLabel: string;
  dir: TextDirection;
  locale: string;
}

export interface DetectionResult {
  code: SupportedLanguage;
  dir: TextDirection;
  confidence: 'high' | 'medium' | 'low';
  isMixed: boolean;
  secondaryCode?: SupportedLanguage;
}

export interface LocalizedText {
  ar: string;
  en: string;
  fr: string;
  es: string;
  ko: string;
  ja: string;
  zh: string;
}

export type NarrativeStyle = 'story' | 'balanced' | 'casual';

export type CharacterCategory = 'calm' | 'cold' | 'fiery' | 'chaotic' | 'teasing' | 'custom';

export type CharacterUniverse =
  | 'anime'
  | 'philosopher'
  | 'cartoon'
  | 'manhwa'
  | 'fantasy'
  | 'scifi'
  | 'mystery'
  | 'celebrity'
  | 'realistic';

export type CharacterMood =
  | 'calm'
  | 'cold'
  | 'annoyed'
  | 'chaotic'
  | 'amused'
  | 'soft'
  | 'intrigued';

export type CharacterVisibility = 'public' | 'private';

export interface CharacterProfile {
  id: string;
  /** Canonical name preserved identically across all UI & conversation languages */
  name: string;
  /** Bold personality archetype for quick discovery and voice tuning */
  category: CharacterCategory;
  /** Story world: anime, manhwa, fantasy, scifi, mystery, celebrity, realistic */
  universe: CharacterUniverse;
  /** Whether the character is listed as public or private */
  visibility?: CharacterVisibility;
  /** Opening scene, atmosphere, and live events/setting */
  scenario: LocalizedText;
  /** Subtle origin/city metadata */
  origin: LocalizedText;
  /** Role description localized to UI language */
  role: LocalizedText;
  /** Personality description localized to UI language */
  personality: LocalizedText;
  /** Character backstory / past history */
  backstory?: LocalizedText;
  /** Character speaking mannerisms & vocal habits */
  speechStyle?: LocalizedText;
  /** Speech rhythm & attitude instructions used in system prompt */
  voicePrompt: string;
  /** Default temperament tags (rendered as quiet unboxed inline metadata) */
  traits: LocalizedText[];
  /** Generated editorial portrait URL or user-uploaded data URL */
  avatarUrl?: string;
  /** Vertical focal point (0 = top, 50 = center, 100 = bottom) for portrait framing */
  imageFocus?: number;
  accentColor: string;
  /** Culturally natural starter lines in each language */
  starters: Record<SupportedLanguage, string[]>;
  /** Initial greeting per language (expressive casual roleplay) */
  greetings: LocalizedText;
  /** Is this a user-created character? */
  isCustom?: boolean;
}

export interface ReplyChoiceOption {
  content: string;
  language: SupportedLanguage;
  mood: CharacterMood;
  toneTag?: string;
}

export interface MessageNuance {
  targetLanguage: SupportedLanguage;
  translation: string;
  toneNote: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  /** Auto-detected or confirmed language code of this specific message */
  language: SupportedLanguage;
  /** Script direction computed for this message independent of app UI direction */
  dir: TextDirection;
  /** Live emotional state returned by the character for this turn */
  mood?: CharacterMood;
  /** Optional detection note (e.g. switched automatically from French to Arabic) */
  switchedFrom?: SupportedLanguage;
  /** Confidence when auto-detected */
  detectionConfidence?: 'high' | 'medium' | 'low';
  /** Multiple selectable character reply alternatives returned together */
  alternatives?: ReplyChoiceOption[];
  /** Cached natural translations/nuance notes keyed by target UI language */
  nuances?: Partial<Record<SupportedLanguage, MessageNuance>>;
}

export interface UserPersonaProfile {
  id: string;
  name: string;
  description: string;
  avatarUrl?: string;
  isDefault?: boolean;
}

export interface ConversationRecord {
  id: string;
  characterId: string;
  /** Independent language preference for THIS conversation only */
  replyLanguageMode: ReplyLanguageMode;
  /** Roleplay narration density for expressive storytelling */
  narrativeStyle: NarrativeStyle;
  /** Last detected language from user messages in this conversation */
  lastDetectedLanguage: SupportedLanguage;
  /** Current live mood of the character */
  currentMood?: CharacterMood;
  /** Shared persistent context/memory preserved across language switches */
  memoryNotes: string;
  /** Optional user persona (name, role, relationship) kept inside this chat */
  userPersona?: string;
  /** Optional linked saved UserPersonaProfile ID for this conversation */
  userPersonaId?: string;
  /** Number of messages summarized into long-term memory */
  lastSummarizedCount?: number;
  messages: ChatMessage[];
  updatedAt: string;
}

export type ActiveView =
  | 'home'
  | 'favorites'
  | 'chats'
  | 'studio'
  | 'characters'
  | 'search'
  | 'account'
  | 'googleChat';

export type ReadingScale = 'sm' | 'md' | 'lg';

export type AgeTier = 'standard' | 'adult18';
