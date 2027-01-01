import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Globe,
  ImagePlus,
  Lock,
  Pencil,
  RotateCw,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  CharacterCategory,
  CharacterProfile,
  CharacterUniverse,
  CharacterVisibility,
  ReplyLanguageMode,
  SupportedLanguage,
} from '../types/novera';
import { PRESET_PORTRAITS } from '../data/characters';
import { SUPPORTED_LANGUAGES } from '../lib/languageDetect';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  getCategoryLabel,
  getUniverseLabel,
  SCENARIO_UI_LABELS,
  SETUP_WIZARD_LABELS,
  STUDIO_UPGRADE_LABELS,
} from '../lib/extraLabels';

interface CreateCharacterModalProps {
  uiLanguage: SupportedLanguage;
  initialCharacter?: CharacterProfile;
  onClose: () => void;
  onSave: (
    character: CharacterProfile,
    defaultMode: ReplyLanguageMode,
    isEdit: boolean,
    initialMemory?: string
  ) => void;
}

const ARCHETYPE_OPTIONS: Array<{ id: CharacterCategory; color: string }> = [
  { id: 'cold', color: '#5B21B6' },
  { id: 'fiery', color: '#B91C1C' },
  { id: 'chaotic', color: '#9333EA' },
  { id: 'calm', color: '#3730A3' },
  { id: 'teasing', color: '#7C3AED' },
];

const UNIVERSE_OPTIONS: CharacterUniverse[] = [
  'realistic',
  'anime',
  'philosopher',
  'cartoon',
  'manhwa',
  'fantasy',
  'scifi',
  'mystery',
  'celebrity',
];

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxW = 540;
        const maxH = 720;
        let { width, height } = img;
        const ratio = Math.min(1, maxW / width, maxH / height);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function CreateCharacterModal({
  uiLanguage,
  initialCharacter,
  onClose,
  onSave,
}: CreateCharacterModalProps) {
  const isEdit = Boolean(initialCharacter);
  const t = UI_TRANSLATIONS[uiLanguage];
  const s = SCENARIO_UI_LABELS[uiLanguage];
  const u = STUDIO_UPGRADE_LABELS[uiLanguage];
  const wiz = SETUP_WIZARD_LABELS[uiLanguage];
  const fileRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState(initialCharacter?.name ?? '');
  const [role, setRole] = useState(initialCharacter?.role[uiLanguage] ?? '');
  const [universe, setUniverse] = useState<CharacterUniverse>(
    initialCharacter?.universe ?? 'realistic'
  );
  const [category, setCategory] = useState<CharacterCategory>(
    initialCharacter?.category === 'custom'
      ? 'cold'
      : initialCharacter?.category ?? 'cold'
  );
  const [visibility, setVisibility] = useState<CharacterVisibility>(
    initialCharacter?.visibility ?? 'public'
  );
  const [accentColor, setAccentColor] = useState(
    initialCharacter?.accentColor ?? '#7C3AED'
  );
  const [avatarUrl, setAvatarUrl] = useState<string>(
    initialCharacter?.avatarUrl ?? PRESET_PORTRAITS[0].url
  );
  const [imageUrlInput, setImageUrlInput] = useState(
    initialCharacter?.avatarUrl && /^https?:\/\//i.test(initialCharacter.avatarUrl)
      ? initialCharacter.avatarUrl
      : ''
  );
  const [imageFocus, setImageFocus] = useState<number>(
    typeof initialCharacter?.imageFocus === 'number' ? initialCharacter.imageFocus : 15
  );

  // Combined deep Story / Memory field (supports 3,000 - 6,500+ characters!)
  const initialStoryText =
    initialCharacter?.backstory?.[uiLanguage] ||
    initialCharacter?.scenario[uiLanguage] ||
    '';
  const [storyMemory, setStoryMemory] = useState(initialStoryText);
  const [firstMessage, setFirstMessage] = useState(
    initialCharacter?.greetings[uiLanguage] ?? ''
  );
  const [editingFirstMsg, setEditingFirstMsg] = useState(false);
  const [isGeneratingIntro, setIsGeneratingIntro] = useState(false);
  const [genError, setGenError] = useState('');

  // Auto-synthesized rich details populated by Generate (or sensible defaults)
  const [aiScenario, setAiScenario] = useState(
    initialCharacter?.scenario[uiLanguage] ?? ''
  );
  const [aiPersonality, setAiPersonality] = useState(
    initialCharacter?.personality[uiLanguage] ?? ''
  );

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [defaultMode, setDefaultMode] = useState<ReplyLanguageMode>('auto');
  const [photoError, setPhotoError] = useState('');

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError(s.photoRequiredHint);
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      setAvatarUrl(compressed);
      setImageUrlInput('');
      setPhotoError('');
    } catch {
      setPhotoError(s.photoRequiredHint);
    }
  }

  function handleUrlChange(val: string) {
    setImageUrlInput(val);
    const trimmed = val.trim();
    if (/^https?:\/\/\S+$/i.test(trimmed)) {
      setAvatarUrl(trimmed);
      setPhotoError('');
    }
  }

  async function handleGenerateIntro() {
    const cleanName = name.trim();
    if (!cleanName || isGeneratingIntro) return;
    setIsGeneratingIntro(true);
    setGenError('');
    try {
      const res = await fetch('/api/generate-character-intro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          story: storyMemory.trim(),
          universe,
          category,
          targetLanguage: uiLanguage,
        }),
      });
      const data = (await res.json()) as {
        firstMessage?: string;
        role?: string;
        personality?: string;
        scenario?: string;
        error?: string;
      };
      if (!res.ok || !data.firstMessage) {
        throw new Error(data.error || t.errorGeneric);
      }
      setFirstMessage(data.firstMessage.trim());
      if (data.role && !role.trim()) setRole(data.role.trim());
      if (data.personality) setAiPersonality(data.personality.trim());
      if (data.scenario) setAiScenario(data.scenario.trim());
      setEditingFirstMsg(false);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsGeneratingIntro(false);
    }
  }

  function buildFallbackGreeting(cleanName: string, cleanStory: string): Record<SupportedLanguage, string> {
    if (firstMessage.trim()) {
      const custom = firstMessage.trim();
      return {
        ar: custom,
        en: custom,
        fr: custom,
        es: custom,
        ko: custom,
        ja: custom,
        zh: custom,
      };
    }
    const snippet = cleanStory ? cleanStory.slice(0, 120).trim() : '';
    return {
      ar: snippet
        ? `*يقتربُ ${cleanName} بخطواتٍ واثقةٍ وعيناه مثبّتتان عليك وسط الأجواء المتوتّرة* "أخيراً التقينا… كنتُ أنتظر هذه اللحظة طويلاً."`
        : `*ينظر ${cleanName} إليك مباشرةً بنظرةٍ عميقةٍ* "أهلاً بقدومك… لنرَ الآن ما الذي يجمعنا هنا."`,
      en: `*${cleanName} steps closer, gaze locked right onto you* "Finally—we meet. I have been waiting for this moment."`,
      fr: `*${cleanName} s’approche calmement sans te quitter des yeux* "Enfin te voilà. Voyons la suite."`,
      es: `*${cleanName} se acerca despacio sin apartar la mirada* "Por fin estás aquí."`,
      ko: `*${cleanName}이 시선을 고정한 채 다가온다* "드디어 만났네. 기다리고 있었어."`,
      ja: `*${cleanName}が視線を外さず歩み寄る* "ようやく会えたな。待っていたぞ。"`,
      zh: `*${cleanName}目光紧锁着你走近* "终于见面了……我等你很久了。"`,
    };
  }

  function handleSaveSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setStep(1);
      return;
    }
    if (!avatarUrl) {
      setPhotoError(s.photoRequiredHint);
      setStep(1);
      return;
    }

    const cleanStory = storyMemory.trim().slice(0, 6500);
    const universeLabel = getUniverseLabel(universe, uiLanguage);
    const archetypeLabel = getCategoryLabel(category, uiLanguage);
    const cleanRole = role.trim() || `${universeLabel} · ${archetypeLabel}`;
    const cleanScenario =
      aiScenario.trim() ||
      cleanStory.slice(0, 900) ||
      `${universeLabel} — ${cleanName}.`;
    const cleanPersonality =
      aiPersonality.trim() ||
      (cleanStory
        ? `Deeply driven by their story: ${cleanStory.slice(0, 420)}`
        : `Vivid ${category} character in a ${universe} setting—expressive, emotional, and unforgettable.`);

    const localized = (val: string) => ({
      ar: val,
      en: val,
      fr: val,
      es: val,
      ko: val,
      ja: val,
      zh: val,
    });

    const mergeLocalized = (existing: CharacterProfile['scenario'] | undefined, next: string) =>
      existing ? { ...existing, [uiLanguage]: next } : localized(next);

    const greetingsObj = firstMessage.trim()
      ? isEdit
        ? mergeLocalized(initialCharacter?.greetings, firstMessage.trim())
        : localized(firstMessage.trim())
      : initialCharacter?.greetings ?? buildFallbackGreeting(cleanName, cleanStory);

    const savedChar: CharacterProfile = {
      id: initialCharacter?.id ?? `custom_${Date.now()}`,
      name: cleanName,
      universe,
      category,
      visibility,
      avatarUrl,
      imageFocus,
      accentColor,
      isCustom: initialCharacter?.isCustom ?? true,
      origin: isEdit
        ? mergeLocalized(initialCharacter?.origin, cleanRole)
        : localized(cleanRole),
      role: isEdit ? mergeLocalized(initialCharacter?.role, cleanRole) : localized(cleanRole),
      scenario: isEdit
        ? mergeLocalized(initialCharacter?.scenario, cleanScenario)
        : localized(cleanScenario),
      personality: isEdit
        ? mergeLocalized(initialCharacter?.personality, cleanPersonality)
        : localized(cleanPersonality),
      ...(cleanStory
        ? {
            backstory: isEdit
              ? mergeLocalized(initialCharacter?.backstory, cleanStory)
              : localized(cleanStory),
          }
        : initialCharacter?.backstory
          ? { backstory: initialCharacter.backstory }
          : {}),
      ...(initialCharacter?.speechStyle ? { speechStyle: initialCharacter.speechStyle } : {}),
      traits:
        initialCharacter?.traits && isEdit
          ? initialCharacter.traits
          : [localized(universeLabel), localized(archetypeLabel)],
      voicePrompt: `You are ${cleanName}. Universe: ${universe.toUpperCase()}. Archetype: ${category.toUpperCase()}. Role: ${cleanRole}. CORE CHARACTER STORY & LORE (OBEY EVERY NAME, DATE, OBSESSION, RELATIONSHIP & DETAIL STRICTLY):\n${cleanStory || cleanScenario}\nPersonality: ${cleanPersonality}. Never break character or sound generic, and always keep your canonical name "${cleanName}".`,
      greetings: greetingsObj,
      starters: initialCharacter?.starters ?? {
        ar: ['*ألتفتُ إليك بترقّب* "تحدّث الآن… ما الذي تريده منّي؟"'],
        en: ['*Looks straight at you* "Talk to me—what is happening right now?"'],
        fr: ['"Dis-moi tout… qu’est-ce qui se passe ici ?"'],
        es: ['"Dime qué está pasando aquí ahora mismo."'],
        ko: ['"지금 여기서 무슨 일인지 말해 봐."'],
        ja: ['"今ここで何が起きているんだ？"'],
        zh: ['"先说说现在到底是怎么回事？"'],
      },
    };

    onSave(savedChar, defaultMode, isEdit, cleanStory || undefined);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/82 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-char-title"
    >
      <div className="max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-purple-500/25 bg-[#100C1C] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_24px_80px_rgba(88,28,135,0.45)] sm:rounded-3xl sm:p-6">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-purple-400/30 sm:hidden" />

        {/* Header + Segmented Setup Progress Bar (Chai-style) */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="create-char-title" className="text-base font-semibold text-white">
            {isEdit ? u.editModalTitle : wiz.setupTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#A79EC7] transition-colors hover:bg-purple-500/15 hover:text-white"
            aria-label={t.cancelButton}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 2-Step Segmented Bar */}
        <div className="mb-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="flex flex-col items-start gap-1.5 text-start"
          >
            <span
              className={`h-1.5 w-full rounded-full transition-colors ${
                step === 1
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#C084FC]'
                  : 'bg-purple-500/35'
              }`}
            />
            <span
              className={`text-[11px] font-medium ${
                step === 1 ? 'text-white' : 'text-[#9B93B8]'
              }`}
            >
              1. {wiz.step1Label}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (name.trim()) setStep(2);
            }}
            className="flex flex-col items-start gap-1.5 text-start"
          >
            <span
              className={`h-1.5 w-full rounded-full transition-colors ${
                step === 2
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#C084FC]'
                  : 'bg-white/10'
              }`}
            />
            <span
              className={`text-[11px] font-medium ${
                step === 2 ? 'text-white' : 'text-[#9B93B8]'
              }`}
            >
              2. {wiz.step2Label}
            </span>
          </button>
        </div>

        <form onSubmit={handleSaveSubmit} className="space-y-4">
          {step === 1 ? (
            <>
              {/* Centered Photo Picker + Gallery Upload + Presets */}
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-purple-500/20 bg-[#0A0712] p-4">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="group relative h-28 w-24 overflow-hidden rounded-2xl border border-purple-400/40 bg-[#140E24] shadow-[0_0_24px_rgba(124,58,237,0.28)]"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={name || 'Avatar'}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                      style={{ objectPosition: `50% ${imageFocus}%` }}
                    />
                  ) : null}
                  <span className="absolute bottom-1.5 end-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-purple-600 text-white shadow-md ring-2 ring-[#0A0712] transition-transform group-hover:scale-105">
                    <Camera className="h-3.5 w-3.5" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-purple-400/35 bg-purple-600/15 px-4 py-1.5 text-xs font-semibold text-purple-100 transition-colors hover:bg-purple-600/30"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-purple-300" />
                  <span>{s.uploadPhotoButton}</span>
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                />

                <div className="w-full space-y-2 pt-1">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {PRESET_PORTRAITS.map((preset) => {
                      const active = avatarUrl === preset.url;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          title={preset.label}
                          onClick={() => {
                            setAvatarUrl(preset.url);
                            setImageUrlInput('');
                            setPhotoError('');
                          }}
                          className={`relative h-12 w-10 shrink-0 overflow-hidden rounded-lg transition-all ${
                            active
                              ? 'ring-2 ring-purple-400 ring-offset-2 ring-offset-[#0A0712]'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top"
                          />
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="url"
                    dir="ltr"
                    value={imageUrlInput}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder={u.imageUrlPlaceholder}
                    className="w-full rounded-xl border border-purple-500/20 bg-[#130E22] px-3 py-2 text-xs text-white placeholder:text-[#7D749E] outline-none focus:border-purple-400/60"
                  />

                  <div className="flex items-center gap-3">
                    <label className="text-[11px] text-[#A79EC7] whitespace-nowrap shrink-0">
                      {u.imageFocusLabel}
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={imageFocus}
                      onChange={(e) => setImageFocus(Number(e.target.value))}
                      className="h-1 flex-1 accent-purple-500"
                    />
                    <span className="w-8 text-end text-[11px] text-purple-200/80 tabular-nums">
                      {imageFocus}%
                    </span>
                  </div>
                </div>

                {photoError ? <p className="text-xs text-red-400">{photoError}</p> : null}
              </div>

              {/* Simple Name + Optional 1-Line Tagline */}
              <div className="space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-purple-100">
                    {wiz.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    dir="auto"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={wiz.namePlaceholder}
                    className="h-11 w-full rounded-xl border border-purple-500/25 bg-[#0A0712] px-3.5 text-sm text-white placeholder:text-[#7D749E] outline-none focus:border-purple-400"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-purple-100">
                    {wiz.taglineLabel}
                  </label>
                  <input
                    type="text"
                    dir="auto"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder={wiz.taglinePlaceholder}
                    className="h-11 w-full rounded-xl border border-purple-500/20 bg-[#0A0712] px-3.5 text-xs text-white placeholder:text-[#7D749E] outline-none focus:border-purple-400"
                  />
                </div>

                {/* Quick World Picker */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-purple-100">
                    {s.universeFieldLabel}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {UNIVERSE_OPTIONS.map((uOpt) => {
                      const active = universe === uOpt;
                      return (
                        <button
                          key={uOpt}
                          type="button"
                          onClick={() => setUniverse(uOpt)}
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white'
                              : 'bg-purple-500/10 text-[#B4AED0] hover:bg-purple-500/20 hover:text-white'
                          }`}
                        >
                          {getUniverseLabel(uOpt, uiLanguage)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  disabled={!name.trim() || !avatarUrl}
                  onClick={() => setStep(2)}
                  className="flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-sm font-semibold text-white shadow-[0_0_24px_rgba(124,58,237,0.45)] transition-all hover:brightness-110 disabled:opacity-40"
                >
                  {wiz.continueButton}
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Step 2: Matches Chai Setup Screen — Center Avatar + First Message (Generate/Edit) + Long Memory/Story */}
              <div className="flex flex-col items-center text-center">
                <div className="h-20 w-20 overflow-hidden rounded-2xl border border-purple-400/35 bg-[#0A0712] shadow-lg">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                      style={{ objectPosition: `50% ${imageFocus}%` }}
                    />
                  ) : null}
                </div>
                <div className="mt-2 text-sm font-semibold text-white">
                  {name.trim()}
                  {role.trim() ? (
                    <span className="font-normal text-purple-200/80"> · {role.trim()}</span>
                  ) : null}
                </div>
              </div>

              {/* Long Story & Memory Box (supports 3,000 - 6,500 chars!) */}
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-white">
                    {wiz.memoryTitle}
                  </label>
                  <span className="text-[11px] text-purple-300/80 tabular-nums">
                    {storyMemory.length}/6500
                  </span>
                </div>
                <p className="mb-2 text-[11px] leading-relaxed text-[#A79EC7]">
                  {wiz.memoryHint}
                </p>
                <textarea
                  rows={6}
                  maxLength={6500}
                  dir="auto"
                  value={storyMemory}
                  onChange={(e) => setStoryMemory(e.target.value)}
                  placeholder={wiz.memoryPlaceholder}
                  className="w-full resize-y rounded-2xl border border-purple-400/40 bg-[#0A0712] px-3.5 py-3 text-xs leading-relaxed text-white placeholder:text-[#7D749E] outline-none transition-colors focus:border-purple-300 focus:ring-1 focus:ring-purple-400/40"
                />
              </div>

              {/* First Message Card with AI Generate + Inline Edit */}
              <div>
                <div className="mb-1.5 text-xs font-semibold text-white">
                  {wiz.firstMessageTitle}
                </div>
                <div className="overflow-hidden rounded-2xl border border-purple-500/25 bg-[#151026]">
                  {editingFirstMsg ? (
                    <textarea
                      rows={4}
                      dir="auto"
                      value={firstMessage}
                      onChange={(e) => setFirstMessage(e.target.value)}
                      placeholder={s.firstMsgPlaceholder}
                      className="w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-xs leading-relaxed text-white placeholder:text-[#7D749E] outline-none"
                    />
                  ) : (
                    <div
                      dir="auto"
                      className="min-h-[82px] px-4 pt-3.5 pb-2 text-xs leading-relaxed text-[#EDE9FE]"
                    >
                      {firstMessage.trim() ? (
                        firstMessage
                      ) : (
                        <span className="text-[#9B93B8]">{wiz.firstMessageAutoFallback}</span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 border-t border-purple-500/15 bg-[#110C1F] px-3.5 py-2">
                    <span className="inline-flex items-center gap-1 text-[10.5px] text-purple-300/80">
                      <Sparkles className="h-3 w-3" />
                      <span>AI</span>
                    </span>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={isGeneratingIntro}
                        onClick={handleGenerateIntro}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-purple-200 transition-colors hover:bg-purple-500/20 hover:text-white disabled:opacity-50"
                      >
                        <RotateCw
                          className={`h-3.5 w-3.5 ${isGeneratingIntro ? 'animate-spin' : ''}`}
                        />
                        <span>
                          {isGeneratingIntro ? wiz.generatingButton : wiz.generateButton}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingFirstMsg((prev) => !prev)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-purple-200 transition-colors hover:bg-purple-500/20 hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>{editingFirstMsg ? wiz.doneEditButton : wiz.editButton}</span>
                      </button>
                    </div>
                  </div>
                </div>
                {genError ? (
                  <p className="mt-1.5 text-xs text-red-400">{genError}</p>
                ) : null}
              </div>

              {/* Optional Collapsible Advanced Tweaks */}
              <div className="rounded-2xl border border-purple-500/15 bg-[#0A0712]/70">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((prev) => !prev)}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-medium text-[#B4AED0] hover:text-white"
                >
                  <span>{wiz.moreOptionsLabel}</span>
                  {showAdvanced ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>

                {showAdvanced ? (
                  <div className="space-y-3 border-t border-purple-500/15 p-3.5">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-purple-100">
                        {t.charactersHeading}
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {ARCHETYPE_OPTIONS.map((opt) => {
                          const active = category === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setCategory(opt.id);
                                setAccentColor(opt.color);
                              }}
                              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                active
                                  ? 'text-white ring-1 ring-purple-300/60'
                                  : 'bg-purple-500/10 text-[#B4AED0] hover:text-white'
                              }`}
                              style={active ? { backgroundColor: opt.color } : undefined}
                            >
                              {getCategoryLabel(opt.id, uiLanguage)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-purple-100">
                          {u.visibilityLabel}
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setVisibility('public')}
                            className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-medium ${
                              visibility === 'public'
                                ? 'border-purple-400/60 bg-purple-600 text-white'
                                : 'border-purple-500/20 bg-[#120D22] text-[#A79EC7]'
                            }`}
                          >
                            <Globe className="h-3.5 w-3.5" />
                            <span>{u.visibilityPublic}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setVisibility('private')}
                            className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-medium ${
                              visibility === 'private'
                                ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                                : 'border-purple-500/20 bg-[#120D22] text-[#A79EC7]'
                            }`}
                          >
                            <Lock className="h-3.5 w-3.5" />
                            <span>{u.visibilityPrivate}</span>
                          </button>
                        </div>
                      </div>

                      {!isEdit ? (
                        <div>
                          <label className="mb-1 block text-xs font-medium text-purple-100">
                            {t.createModalDefaultLangLabel}
                          </label>
                          <select
                            value={defaultMode}
                            onChange={(e) => setDefaultMode(e.target.value as ReplyLanguageMode)}
                            className="h-[38px] w-full rounded-xl border border-purple-500/20 bg-[#120D22] px-3 text-xs text-white outline-none"
                          >
                            <option value="auto" className="bg-[#100C1C]">
                              {t.autoDetectLabel}
                            </option>
                            {SUPPORTED_LANGUAGES.map((lang) => (
                              <option key={lang.code} value={lang.code} className="bg-[#100C1C]">
                                {lang.nativeName}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Clean Chai-style Continue / Save & Back Buttons */}
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="submit"
                  className="flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-sm font-semibold text-white shadow-[0_0_24px_rgba(124,58,237,0.45)] transition-all hover:brightness-110"
                >
                  {isEdit ? u.saveChangesButton : wiz.finishButton}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="h-10 w-full rounded-xl text-xs font-medium text-[#B4AED0] transition-colors hover:bg-purple-500/10 hover:text-white"
                >
                  {wiz.backButton}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
