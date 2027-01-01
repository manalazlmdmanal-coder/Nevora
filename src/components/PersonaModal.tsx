import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Pencil,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { SupportedLanguage, UserPersonaProfile } from '../types/novera';
import { PRESET_PORTRAITS } from '../data/characters';
import { getLanguageMeta } from '../lib/languageDetect';
import { PERSONA_LABELS } from '../lib/extraLabels';

interface PersonaModalProps {
  uiLanguage: SupportedLanguage;
  personas: UserPersonaProfile[];
  activePersonaId?: string;
  initialOpenEditor?: boolean;
  onClose: () => void;
  onSelectForChat: (personaId: string | undefined) => void;
  onSavePersona: (persona: UserPersonaProfile) => void;
  onDeletePersona: (personaId: string) => void;
}

function compressAvatarDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read error'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('empty'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const size = 280;
        const ratio = Math.min(1, size / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function PersonaModal({
  uiLanguage,
  personas,
  activePersonaId,
  initialOpenEditor = false,
  onClose,
  onSelectForChat,
  onSavePersona,
  onDeletePersona,
}: PersonaModalProps) {
  const p = PERSONA_LABELS[uiLanguage];
  const isRtl = getLanguageMeta(uiLanguage).dir === 'rtl';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const fileRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  const [mode, setMode] = useState<'list' | 'edit'>(
    initialOpenEditor || personas.length === 0 ? 'edit' : 'list'
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string>(PRESET_PORTRAITS[1]?.url ?? '');
  const [isDefault, setIsDefault] = useState<boolean>(personas.length === 0);

  function openNewEditor() {
    setEditingId(null);
    setName('');
    setDescription('');
    setAvatarUrl(PRESET_PORTRAITS[1]?.url ?? '');
    setIsDefault(personas.length === 0);
    setMode('edit');
  }

  function openExistingEditor(persona: UserPersonaProfile) {
    setEditingId(persona.id);
    setName(persona.name);
    setDescription(persona.description);
    setAvatarUrl(persona.avatarUrl ?? PRESET_PORTRAITS[1]?.url ?? '');
    setIsDefault(Boolean(persona.isDefault));
    setMode('edit');
  }

  async function handleAvatarUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const compressed = await compressAvatarDataUrl(file);
      setAvatarUrl(compressed);
    } catch {
      // ignore quietly
    }
  }

  function appendPromptChip(label: string) {
    const clean = label.replace(/^\+\s*/, '');
    setDescription((prev) => {
      const prefix = prev.trim() ? `${prev.trimEnd()}\n` : '';
      return `${prefix}${clean}: `.slice(0, 1200);
    });
    requestAnimationFrame(() => descRef.current?.focus());
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;

    const saved: UserPersonaProfile = {
      id: editingId ?? `persona_${Date.now()}`,
      name: cleanName.slice(0, 80),
      description: description.trim().slice(0, 1200),
      avatarUrl: avatarUrl || undefined,
      isDefault,
    };

    onSavePersona(saved);
    onSelectForChat(saved.id);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={p.modalTitle}
    >
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-purple-500/25 bg-[#100C1C] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_24px_80px_rgba(88,28,135,0.45)] sm:rounded-3xl sm:p-6">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-purple-400/30 sm:hidden" />

        {mode === 'list' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">{p.modalTitle}</h2>
                <p className="mt-0.5 text-xs text-[#A79EC7]">{p.switchPersonaHint}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A79EC7] hover:bg-purple-500/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onSelectForChat(undefined);
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-3 text-start text-xs font-medium transition-colors ${
                  !activePersonaId
                    ? 'border-purple-400 bg-purple-600/20 text-white'
                    : 'border-purple-500/15 bg-[#0A0712] text-[#B4AED0] hover:border-purple-400/40 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500/20 text-purple-200">
                    <User className="h-4 w-4" />
                  </span>
                  <span>{p.noPersonaOption}</span>
                </span>
                {!activePersonaId ? <Check className="h-4 w-4 text-purple-300" /> : null}
              </button>

              {personas.map((persona) => {
                const isSelected = activePersonaId === persona.id;
                return (
                  <div
                    key={persona.id}
                    className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 transition-colors ${
                      isSelected
                        ? 'border-purple-400 bg-purple-600/20'
                        : 'border-purple-500/15 bg-[#0A0712] hover:border-purple-400/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectForChat(persona.id);
                        onClose();
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 text-start"
                    >
                      {persona.avatarUrl ? (
                        <img
                          src={persona.avatarUrl}
                          alt={persona.name}
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-purple-400/40"
                        />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-600/30 text-sm font-semibold text-white">
                          {persona.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-white">
                            {persona.name}
                          </span>
                          {persona.isDefault ? (
                            <span className="text-[10px] font-medium text-purple-300">
                              · {p.defaultBadge}
                            </span>
                          ) : null}
                        </div>
                        {persona.description ? (
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#A79EC7]">
                            {persona.description}
                          </p>
                        ) : null}
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openExistingEditor(persona)}
                        aria-label="Edit persona"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A79EC7] hover:bg-purple-500/20 hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePersona(persona.id)}
                        aria-label="Delete persona"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A79EC7] hover:bg-red-500/15 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openNewEditor}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-sm font-semibold text-white shadow-[0_0_20px_rgba(124,58,237,0.4)] transition-all hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              <span>{p.addNewPersonaButton}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            {/* Header matching Screenshot #3 */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => (personas.length > 0 ? setMode('list') : onClose())}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-purple-100 hover:bg-purple-500/25"
              >
                <BackIcon className="h-4 w-4" />
              </button>
              <h2 className="text-base font-semibold text-white">{p.newPersonaTitle}</h2>
              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#A79EC7] hover:bg-purple-500/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Centered Circular Avatar with Camera Badge */}
            <div className="flex flex-col items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="group relative h-20 w-20 rounded-full border border-purple-400/40 bg-[#0A0712] p-0.5 shadow-[0_0_24px_rgba(124,58,237,0.3)]"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name || 'Persona'}
                    referrerPolicy="no-referrer"
                    className="h-full w-full rounded-full object-cover object-top"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-purple-600/25 text-purple-200">
                    <User className="h-8 w-8" />
                  </span>
                )}
                <span className="absolute bottom-0 end-0 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white shadow-md ring-2 ring-[#100C1C] transition-transform group-hover:scale-105">
                  <Camera className="h-3.5 w-3.5" />
                </span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                {PRESET_PORTRAITS.slice(0, 7).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setAvatarUrl(preset.url)}
                    className={`h-8 w-8 shrink-0 overflow-hidden rounded-full transition-all ${
                      avatarUrl === preset.url
                        ? 'ring-2 ring-purple-400'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* My Name */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-purple-100">
                {p.myNameLabel}
              </label>
              <input
                type="text"
                required
                dir="auto"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={p.myNamePlaceholder}
                className="h-11 w-full rounded-xl border border-purple-500/20 bg-[#18122B] px-3.5 text-sm text-white placeholder:text-[#7D749E] outline-none focus:border-purple-400"
              />
            </div>

            {/* My Description + Counter + Quick Trait Chips */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-purple-100">
                {p.myDescriptionLabel}
              </label>
              <div className="relative rounded-2xl border border-purple-400/45 bg-[#0A0712] p-3 focus-within:border-purple-300 focus-within:ring-1 focus-within:ring-purple-400/40">
                <textarea
                  ref={descRef}
                  rows={4}
                  maxLength={1200}
                  dir="auto"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={p.myDescriptionPlaceholder}
                  className="w-full resize-none bg-transparent pb-4 text-xs leading-relaxed text-white placeholder:text-[#7D749E] outline-none"
                />
                <span className="pointer-events-none absolute bottom-2 end-3 text-[10.5px] text-[#9B93B8] tabular-nums">
                  {description.length}/1200
                </span>
              </div>

              {/* Quick Insert Chips matching Screenshot #3 */}
              <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
                {[p.chipSpecies, p.chipBackstory, p.chipLikes, p.chipDislikes].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => appendPromptChip(chip)}
                    className="rounded-full border border-purple-400/25 bg-[#161028] px-3 py-1.5 text-[11px] font-medium text-purple-100 transition-colors hover:border-purple-300/60 hover:bg-purple-600/25 whitespace-nowrap shrink-0"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Set as Default Toggle */}
            <div className="flex items-center justify-between gap-3 py-1">
              <span className="text-xs font-medium text-purple-100">{p.setAsDefaultLabel}</span>
              <button
                type="button"
                role="switch"
                aria-checked={isDefault}
                onClick={() => setIsDefault((prev) => !prev)}
                className={`relative h-7 w-12 rounded-full transition-colors ${
                  isDefault ? 'bg-gradient-to-r from-[#7C3AED] to-[#10B981]' : 'bg-white/15'
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    isDefault ? 'end-1' : 'start-1'
                  }`}
                />
              </button>
            </div>

            <button
              type="submit"
              disabled={!name.trim()}
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-sm font-semibold text-white shadow-[0_0_24px_rgba(124,58,237,0.45)] transition-all hover:brightness-110 disabled:opacity-40"
            >
              {p.savePersonaButton}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
