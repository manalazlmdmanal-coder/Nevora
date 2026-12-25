import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Globe, Lock, Upload, X } from 'lucide-react';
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
  STUDIO_UPGRADE_LABELS,
} from '../lib/extraLabels';

interface CreateCharacterModalProps {
  uiLanguage: SupportedLanguage;
  initialCharacter?: CharacterProfile;
  onClose: () => void;
  onSave: (character: CharacterProfile, defaultMode: ReplyLanguageMode, isEdit: boolean) => void;
}

const ARCHETYPE_OPTIONS: Array<{ id: CharacterCategory; color: string }> = [
  { id: 'cold', color: '#1E3A5F' },
  { id: 'fiery', color: '#B91C1C' },
  { id: 'chaotic', color: '#DB2777' },
  { id: 'calm', color: '#3D5A80' },
  { id: 'teasing', color: '#065F46' },
];

const UNIVERSE_OPTIONS: CharacterUniverse[] = ['manhwa', 'anime', 'celebrity', 'realistic'];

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
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initialCharacter?.name ?? '');
  const [universe, setUniverse] = useState<CharacterUniverse>(
    initialCharacter?.universe ?? 'manhwa'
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
    initialCharacter?.accentColor ?? '#1E3A5F'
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
  const [role, setRole] = useState(initialCharacter?.role[uiLanguage] ?? '');
  const [scenario, setScenario] = useState(initialCharacter?.scenario[uiLanguage] ?? '');
  const [personality, setPersonality] = useState(
    initialCharacter?.personality[uiLanguage] ?? ''
  );
  const [firstMessage, setFirstMessage] = useState(
    initialCharacter?.greetings[uiLanguage] ?? ''
  );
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

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    if (!avatarUrl) {
      setPhotoError(s.photoRequiredHint);
      return;
    }

    const universeLabel = getUniverseLabel(universe, uiLanguage);
    const archetypeLabel = getCategoryLabel(category, uiLanguage);
    const cleanRole = role.trim() || `${universeLabel} · ${archetypeLabel}`;
    const cleanScenario =
      scenario.trim() ||
      `${universeLabel} atmosphere — a memorable encounter right where the story unfolds.`;
    const cleanPersonality =
      personality.trim() ||
      `Bold ${category} character in a ${universe} setting—casual, reactive, zero stiffness.`;
    const cleanFirst = firstMessage.trim();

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
        ? mergeLocalized(initialCharacter?.origin, `${universeLabel} · ${archetypeLabel}`)
        : localized(`${universeLabel} · ${archetypeLabel}`),
      role: isEdit ? mergeLocalized(initialCharacter?.role, cleanRole) : localized(cleanRole),
      scenario: isEdit
        ? mergeLocalized(initialCharacter?.scenario, cleanScenario)
        : localized(cleanScenario),
      personality: isEdit
        ? mergeLocalized(initialCharacter?.personality, cleanPersonality)
        : localized(cleanPersonality),
      traits:
        initialCharacter?.traits && isEdit
          ? initialCharacter.traits
          : [localized(universeLabel), localized(archetypeLabel)],
      voicePrompt: `You are ${cleanName}. Universe: ${universe.toUpperCase()}. Archetype: ${category.toUpperCase()}. Role: ${cleanRole}. EXACT scenario & events (obey strictly): ${cleanScenario}. Personality & voice: ${cleanPersonality}. Always keep your canonical name "${cleanName}", setting, and natural informal vibe across every language!`,
      greetings: cleanFirst
        ? isEdit
          ? mergeLocalized(initialCharacter?.greetings, cleanFirst)
          : localized(cleanFirst)
        : initialCharacter?.greetings ?? {
            ar: `*ينظر ${cleanName} إليك مباشرةً وسط هذه الأجواء* "أهلاً بقدومك… لنرَ الآن ما الذي ستحمله هذه اللحظة."`,
            en: `*${cleanName} looks right at you as the scene unfolds* "Oh, you showed up. Let us see what happens next."`,
            fr: `*${cleanName} te regarde droit dans les yeux* "Ah, te voilà enfin. Voyons la suite."`,
            es: `*${cleanName} te mira directamente en medio de la escena* "Por fin llegas. Veamos qué pasa ahora."`,
            ko: `*${cleanName}이 특유의 눈빛으로 바라본다* "오, 왔네? 이제 어떤 일이 벌어질까."`,
            ja: `*${cleanName}は雰囲気たっぷりにこちらを見る* "お、来たな。ここからどうなるか見ものだな。"`,
            zh: `*${cleanName}在气氛拉满的场景里直直看过来* "哟，你终于来了？看看接下来会发生什么吧。"`,
          },
      starters: initialCharacter?.starters ?? {
        ar: ['*أتقدّم خطوةً في المشهد* "تحدّث الآن… ما الذي يجري هنا؟"'],
        en: ['*Steps into the scene* "Alright, talk—what is going on here?"'],
        fr: ['"Alors, explique-moi ce qui se passe ici ?"'],
        es: ['"Bueno, dime qué está pasando aquí."'],
        ko: ['"일단 여기서 무슨 일인지 말해봐."'],
        ja: ['"で、ここで何が起きてるの？"'],
        zh: ['"行吧，先说说这儿到底怎么回事？"'],
      },
    };

    onSave(savedChar, defaultMode, isEdit);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-char-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#15171E] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="create-char-title" className="text-lg font-semibold text-white">
            {isEdit ? u.editModalTitle : t.createModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9CA3AF] transition-colors hover:bg-white/10 hover:text-white"
            aria-label={t.cancelButton}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_240px]">
          <div className="space-y-4">
            {/* Photo Upload + Direct URL + Curated Presets + Face Focus */}
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-medium text-[#E4E4E7]">
                  {s.photoFieldLabel}
                </label>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-white/12 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{s.uploadPhotoButton}</span>
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                />
              </div>

              <input
                type="url"
                dir="ltr"
                value={imageUrlInput}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder={u.imageUrlPlaceholder}
                className="mb-2.5 w-full rounded-lg border border-white/10 bg-[#0C0D10] px-3 py-1.5 text-xs text-white placeholder:text-[#71717A] outline-none focus:border-white/35"
              />

              <div className="mb-1.5 text-[11px] text-[#9CA3AF]">{s.choosePresetLabel}</div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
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
                      className={`relative h-14 w-12 shrink-0 overflow-hidden rounded-lg transition-all ${
                        active
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-[#15171E]'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="h-full w-full object-cover object-top"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center gap-3">
                <label className="text-[11px] text-[#9CA3AF] whitespace-nowrap shrink-0">
                  {u.imageFocusLabel}
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={imageFocus}
                  onChange={(e) => setImageFocus(Number(e.target.value))}
                  className="h-1 flex-1 accent-white"
                />
                <span className="w-8 text-end text-[11px] text-[#A1A1AA] tabular-nums">
                  {imageFocus}%
                </span>
              </div>

              {photoError ? (
                <p className="mt-1.5 text-xs text-red-400">{photoError}</p>
              ) : null}
            </div>

            {/* Name + Public/Private Visibility */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#E4E4E7]">
                  {t.createModalNameLabel}
                </label>
                <input
                  type="text"
                  required
                  dir="auto"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.createModalNamePlaceholder}
                  className="w-full rounded-lg border border-white/10 bg-[#0C0D10] px-3.5 py-2.5 text-sm text-white placeholder:text-[#71717A] outline-none focus:border-white/40"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#E4E4E7]">
                  {u.visibilityLabel}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setVisibility('public')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2.5 text-xs font-medium transition-colors ${
                      visibility === 'public'
                        ? 'border-white/40 bg-white text-[#0C0D10]'
                        : 'border-white/10 bg-[#0C0D10] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    <span>{u.visibilityPublic}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibility('private')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2.5 text-xs font-medium transition-colors ${
                      visibility === 'private'
                        ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                        : 'border-white/10 bg-[#0C0D10] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>{u.visibilityPrivate}</span>
                  </button>
                </div>
                <p className="mt-1 text-[10.5px] text-[#9CA3AF]">
                  {visibility === 'public' ? u.visibilityPublicDesc : u.visibilityPrivateDesc}
                </p>
              </div>
            </div>

            {/* Universe & Archetype */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium text-[#E4E4E7]">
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
                        className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-white text-[#0C0D10]'
                            : 'bg-white/[0.06] text-[#A1A1AA] hover:text-white'
                        }`}
                      >
                        {getUniverseLabel(uOpt, uiLanguage)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-[#E4E4E7]">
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
                        className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'text-white ring-1 ring-white/40'
                            : 'bg-white/[0.06] text-[#A1A1AA] hover:text-white'
                        }`}
                        style={active ? { backgroundColor: opt.color } : undefined}
                      >
                        {getCategoryLabel(opt.id, uiLanguage)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Exact Scenario / Events */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#E4E4E7]">
                {s.scenarioFieldLabel}
              </label>
              <textarea
                rows={3}
                required
                dir="auto"
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                placeholder={s.scenarioPlaceholder}
                className="w-full resize-none rounded-lg border border-white/10 bg-[#0C0D10] px-3.5 py-2.5 text-sm text-white placeholder:text-[#71717A] outline-none focus:border-white/40"
              />
            </div>

            {/* Personality */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#E4E4E7]">
                {t.createModalPersonalityLabel}
              </label>
              <textarea
                rows={2}
                required
                dir="auto"
                value={personality}
                onChange={(e) => setPersonality(e.target.value)}
                placeholder={t.createModalPersonalityPlaceholder}
                className="w-full resize-none rounded-lg border border-white/10 bg-[#0C0D10] px-3.5 py-2.5 text-sm text-white placeholder:text-[#71717A] outline-none focus:border-white/40"
              />
            </div>

            {/* First Message + Role */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#E4E4E7]">
                  {s.firstMsgFieldLabel}
                </label>
                <textarea
                  rows={2}
                  dir="auto"
                  value={firstMessage}
                  onChange={(e) => setFirstMessage(e.target.value)}
                  placeholder={s.firstMsgPlaceholder}
                  className="w-full resize-none rounded-lg border border-white/10 bg-[#0C0D10] px-3 py-2 text-xs text-white placeholder:text-[#71717A] outline-none focus:border-white/40"
                />
              </div>
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#E4E4E7]">
                    {t.createModalRoleLabel}
                  </label>
                  <input
                    type="text"
                    dir="auto"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder={t.createModalRolePlaceholder}
                    className="w-full rounded-lg border border-white/10 bg-[#0C0D10] px-3 py-2 text-xs text-white placeholder:text-[#71717A] outline-none focus:border-white/40"
                  />
                </div>
                {!isEdit ? (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#E4E4E7]">
                      {t.createModalDefaultLangLabel}
                    </label>
                    <select
                      value={defaultMode}
                      onChange={(e) => setDefaultMode(e.target.value as ReplyLanguageMode)}
                      className="w-full rounded-lg border border-white/10 bg-[#0C0D10] px-3 py-2 text-xs text-white outline-none focus:border-white/40"
                    >
                      <option value="auto" className="bg-[#15171E]">
                        {t.autoDetectLabel}
                      </option>
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code} className="bg-[#15171E]">
                          {lang.nativeName}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Live Classic Chai-Style Character Card Preview */}
          <div className="flex flex-col justify-between gap-4">
            <div>
              <div className="mb-2 text-xs font-medium text-[#9CA3AF]">{s.previewLabel}</div>
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0C0D10]">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name || 'Preview'}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                    style={{ objectPosition: `50% ${imageFocus}%` }}
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent" />
                <div className="absolute top-3 end-3 inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-[10px] font-medium text-white/90 backdrop-blur-sm">
                  {visibility === 'private' ? (
                    <>
                      <Lock className="h-3 w-3 text-amber-300" />
                      <span>{u.visibilityPrivate}</span>
                    </>
                  ) : (
                    <>
                      <Globe className="h-3 w-3 text-white/80" />
                      <span>{u.visibilityPublic}</span>
                    </>
                  )}
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="text-[11px] font-medium text-white/80">
                    {getUniverseLabel(universe, uiLanguage)} · {getCategoryLabel(category, uiLanguage)}
                  </div>
                  <div className="mt-0.5 truncate text-lg font-semibold text-white">
                    {name.trim() || 'Character'}
                  </div>
                  <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-white/80">
                    {scenario.trim() || personality.trim() || s.scenarioPlaceholder}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="submit"
                disabled={!name.trim() || !avatarUrl}
                className="w-full rounded-xl py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                style={{ backgroundColor: accentColor }}
              >
                {isEdit ? u.saveChangesButton : t.createModalSubmit}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl py-2 text-xs font-medium text-[#A1A1AA] hover:bg-white/[0.06] hover:text-white"
              >
                {t.cancelButton}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
