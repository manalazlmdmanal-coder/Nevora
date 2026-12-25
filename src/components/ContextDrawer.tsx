import { useEffect, useState } from 'react';
import {
  Check,
  Globe,
  Image as ImageIcon,
  Lock,
  Pencil,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AgeTier,
  CharacterProfile,
  ConversationRecord,
  NarrativeStyle,
  ReadingScale,
  SupportedLanguage,
} from '../types/novera';
import { SUPPORTED_LANGUAGES } from '../lib/languageDetect';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  AGE_MODE_LABELS,
  EXTRA_LABELS,
  getMoodLabel,
  getNarrativeStyleLabel,
  getUniverseLabel,
  getVisibilityLabel,
  SCENARIO_UI_LABELS,
  STUDIO_UPGRADE_LABELS,
} from '../lib/extraLabels';
import { CharacterAvatar } from './CharacterAvatar';

interface ContextDrawerProps {
  character: CharacterProfile;
  conversation: ConversationRecord;
  uiLanguage: SupportedLanguage;
  readingScale: ReadingScale;
  ageTier: AgeTier;
  chatBackdropEnabled: boolean;
  isSummarizingMemory?: boolean;
  onToggleBackdrop: () => void;
  onChangeReadingScale: (scale: ReadingScale) => void;
  onChangeAgeTier: (tier: AgeTier) => void;
  onChangeNarrativeStyle: (style: NarrativeStyle) => void;
  onSaveMemory: (notes: string) => void;
  onSavePersona: (persona: string) => void;
  onSummarizeMemory: () => void;
  onEditCharacter: () => void;
  onQuickSwitchSend: (lang: SupportedLanguage) => void;
  onClearChat: () => void;
  onDeleteCharacter?: () => void;
  onCloseMobile?: () => void;
}

const SWITCH_TEST_LINES: Record<SupportedLanguage, string> = {
  ar: '*يبتسمُ باستفزازٍ خفيف* "لنتابعِ الحديثَ ذاته بالعربية الفصحى وبأسلوبك المعتاد."',
  en: '*Smirks slightly* "Let us keep the exact same energy going in English."',
  fr: '*Sourit en coin* "On continue exactement sur la même lancée en français."',
  es: '*Sonríe un poco* "Seguimos con la misma energía en español."',
  ko: '*피식 웃으며* "같은 텐션 그대로 한국어로 계속 얘기해 보자."',
  ja: '*ニヤッとして* "同じノリのまま日本語で続けよう。"',
  zh: '*坏笑一下* "保持同样的脾气，我们用中文接着聊。"',
};

export function ContextDrawer({
  character,
  conversation,
  uiLanguage,
  readingScale,
  ageTier,
  chatBackdropEnabled,
  isSummarizingMemory = false,
  onToggleBackdrop,
  onChangeReadingScale,
  onChangeAgeTier,
  onChangeNarrativeStyle,
  onSaveMemory,
  onSavePersona,
  onSummarizeMemory,
  onEditCharacter,
  onQuickSwitchSend,
  onClearChat,
  onDeleteCharacter,
  onCloseMobile,
}: ContextDrawerProps) {
  const t = UI_TRANSLATIONS[uiLanguage];
  const extra = EXTRA_LABELS[uiLanguage];
  const sceneLabels = SCENARIO_UI_LABELS[uiLanguage];
  const u = STUDIO_UPGRADE_LABELS[uiLanguage];
  const ageLabels = AGE_MODE_LABELS[uiLanguage];

  const [draftMemory, setDraftMemory] = useState(conversation.memoryNotes);
  const [draftPersona, setDraftPersona] = useState(conversation.userPersona ?? '');
  const [savedNotice, setSavedNotice] = useState(false);
  const [savedPersona, setSavedPersona] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmAdultPrompt, setConfirmAdultPrompt] = useState(false);

  useEffect(() => {
    setDraftMemory(conversation.memoryNotes);
    setDraftPersona(conversation.userPersona ?? '');
    setConfirmClear(false);
    setConfirmAdultPrompt(false);
    setSavedNotice(false);
    setSavedPersona(false);
  }, [character.id, conversation.memoryNotes, conversation.userPersona]);

  function handleSaveMemory() {
    onSaveMemory(draftMemory);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  }

  function handleSavePersona() {
    onSavePersona(draftPersona);
    setSavedPersona(true);
    setTimeout(() => setSavedPersona(false), 1800);
  }

  const moodLabel = getMoodLabel(conversation.currentMood, uiLanguage);
  const isPrivate = (character.visibility ?? 'public') === 'private';
  const memoryCount = Math.min(80, conversation.messages.length);

  return (
    <aside className="flex h-full flex-col overflow-y-auto bg-[#12141A] text-[#F4F4F6]">
      <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
        <h2 className="text-xs font-semibold text-white">{t.contextPanelTitle}</h2>
        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9CA3AF] hover:bg-white/10 hover:text-white lg:hidden"
            aria-label={t.hideContextButton}
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="space-y-6 p-5">
        {/* Identity Summary + Edit Image/Scenario */}
        <div className="space-y-3">
          <div className="flex items-start gap-3.5">
            <CharacterAvatar character={character} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF]">
                <span>{getUniverseLabel(character.universe, uiLanguage)}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  {isPrivate ? (
                    <Lock className="h-3 w-3 text-amber-300" />
                  ) : (
                    <Globe className="h-3 w-3" />
                  )}
                  <span>{getVisibilityLabel(character.visibility ?? 'public', uiLanguage)}</span>
                </span>
              </div>
              <div className="mt-0.5 text-lg font-semibold text-white">{character.name}</div>
              <div className="mt-0.5 text-xs text-[#D4D4D8]">{character.origin[uiLanguage]}</div>
              {moodLabel ? (
                <div className="mt-1 text-[11px] text-[#A1A1AA]">
                  {extra.moodPrefix}{' '}
                  <span className="font-medium text-white">{moodLabel}</span>
                </div>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={onEditCharacter}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/[0.05] px-3 py-2 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>{u.editCharacterButton}</span>
          </button>
        </div>

        {/* Exact Opening Scene / Events */}
        <div className="space-y-2 border-t border-white/[0.08] pt-5">
          <div className="text-xs font-semibold text-white">{sceneLabels.sceneBannerLabel}</div>
          <p className="text-xs leading-[1.75] text-[#D4D4D8]">
            {character.scenario[uiLanguage]}
          </p>
        </div>

        {/* Personality & Traits */}
        <div className="space-y-2 border-t border-white/[0.08] pt-5">
          <div className="text-xs font-semibold text-white">{t.personalityLabel}</div>
          <p className="text-xs leading-[1.75] text-[#B4B4BC]">
            {character.personality[uiLanguage]}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs text-[#9CA3AF]">
            {character.traits.map((trait, idx) => (
              <span key={idx} className="inline-flex items-center gap-2">
                {idx > 0 ? <span aria-hidden="true">·</span> : null}
                <span>{trait[uiLanguage]}</span>
              </span>
            ))}
          </div>
        </div>

        {/* User Persona */}
        <div className="space-y-2 border-t border-white/[0.08] pt-5">
          <div className="text-xs font-semibold text-white">{u.personaLabel}</div>
          <textarea
            rows={2}
            dir="auto"
            value={draftPersona}
            onChange={(e) => setDraftPersona(e.target.value)}
            placeholder={u.personaPlaceholder}
            className="w-full resize-none rounded-lg border border-white/10 bg-[#0C0D10] px-3 py-2 text-xs leading-relaxed text-white placeholder:text-[#71717A] outline-none focus:border-white/35"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSavePersona}
              className="rounded-md bg-white/12 px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-white/20"
            >
              {savedPersona ? t.memorySavedLabel : t.saveMemoryButton}
            </button>
          </div>
        </div>

        {/* Long-Term Shared Cross-Language Memory */}
        <div className="space-y-2.5 border-t border-white/[0.08] pt-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">{t.sharedMemoryLabel}</span>
            <span className="text-[10.5px] text-[#9CA3AF] tabular-nums">
              {memoryCount}/80
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-[#9CA3AF]">
            {u.memoryActiveHint.replace('{count}', String(memoryCount))}
          </p>
          <textarea
            rows={4}
            dir="auto"
            value={draftMemory}
            onChange={(e) => setDraftMemory(e.target.value)}
            placeholder={t.sharedMemoryPlaceholder}
            className="w-full resize-y rounded-lg border border-white/10 bg-[#0C0D10] px-3 py-2.5 text-xs leading-relaxed text-white placeholder:text-[#71717A] outline-none transition-colors focus:border-white/35"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={isSummarizingMemory || conversation.messages.length < 2}
              onClick={onSummarizeMemory}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-medium text-[#E4E4E7] transition-colors hover:bg-white/[0.12] disabled:opacity-40 whitespace-nowrap"
            >
              <Sparkles className="h-3 w-3" />
              <span>{isSummarizingMemory ? u.autoMemoryLoading : u.autoMemoryButton}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveMemory}
              className="shrink-0 rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#0C0D10] transition-opacity hover:opacity-90 whitespace-nowrap"
            >
              {savedNotice ? t.memorySavedLabel : t.saveMemoryButton}
            </button>
          </div>
        </div>

        {/* Age & Interaction Tone (Standard Under-18 vs 18+ Emotional Intimacy) */}
        <div className="space-y-2.5 border-t border-white/[0.08] pt-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">{ageLabels.sectionTitle}</span>
            <span
              className={`rounded-md px-2 py-0.5 text-[10.5px] font-medium ${
                ageTier === 'adult18'
                  ? 'bg-rose-500/20 text-rose-200'
                  : 'bg-white/10 text-[#D4D4D8]'
              }`}
            >
              {ageTier === 'adult18' ? ageLabels.badgeAdult : ageLabels.badgeStandard}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setConfirmAdultPrompt(false);
                onChangeAgeTier('standard');
              }}
              className={`flex flex-col items-start rounded-lg px-3 py-2 text-start transition-colors ${
                ageTier === 'standard'
                  ? 'bg-white/14 text-white'
                  : 'bg-white/[0.04] text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2 text-xs font-medium">
                <span>{ageLabels.standardTitle}</span>
                {ageTier === 'standard' ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
              </div>
              <span className="mt-0.5 text-[11px] leading-relaxed text-[#9CA3AF]">
                {ageLabels.standardDesc}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (ageTier === 'adult18') return;
                setConfirmAdultPrompt(true);
              }}
              className={`flex flex-col items-start rounded-lg px-3 py-2 text-start transition-colors ${
                ageTier === 'adult18'
                  ? 'border border-rose-400/35 bg-rose-500/15 text-white'
                  : 'bg-white/[0.04] text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2 text-xs font-medium">
                <span>{ageLabels.adultTitle}</span>
                {ageTier === 'adult18' ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-rose-300" />
                ) : null}
              </div>
              <span className="mt-0.5 text-[11px] leading-relaxed text-[#9CA3AF]">
                {ageLabels.adultDesc}
              </span>
            </button>
          </div>

          {confirmAdultPrompt ? (
            <div className="space-y-2.5 rounded-lg border border-rose-400/30 bg-[#0C0D10] p-3">
              <div className="text-xs font-semibold text-rose-200">{ageLabels.confirmTitle}</div>
              <p className="text-[11px] leading-relaxed text-[#D4D4D8]">{ageLabels.confirmBody}</p>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmAdultPrompt(false);
                    onChangeAgeTier('standard');
                  }}
                  className="rounded-md px-2.5 py-1.5 text-xs text-[#A1A1AA] hover:bg-white/10"
                >
                  {ageLabels.confirmNo}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmAdultPrompt(false);
                    onChangeAgeTier('adult18');
                  }}
                  className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500"
                >
                  {ageLabels.confirmYes}
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Chat Vibe / Narrative Style */}
        <div className="space-y-2.5 border-t border-white/[0.08] pt-5">
          <div className="text-xs font-semibold text-white">{extra.narrativeStyleLabel}</div>
          <div className="grid grid-cols-1 gap-1.5">
            {(['story', 'balanced', 'casual'] as NarrativeStyle[]).map((style) => {
              const active = conversation.narrativeStyle === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => onChangeNarrativeStyle(style)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white/14 text-white'
                      : 'bg-white/[0.04] text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <span>{getNarrativeStyleLabel(style, uiLanguage)}</span>
                  {active ? <Check className="h-3.5 w-3.5" /> : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chai-style Backdrop Toggle + Reading Comfort Scale */}
        <div className="space-y-3 border-t border-white/[0.08] pt-5">
          <button
            type="button"
            onClick={onToggleBackdrop}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              chatBackdropEnabled
                ? 'bg-white/12 text-white'
                : 'bg-white/[0.04] text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <ImageIcon className="h-3.5 w-3.5" />
              <span>{u.backdropToggleLabel}</span>
            </span>
            <span className="text-[11px]">{chatBackdropEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <div>
            <div className="mb-2 text-xs font-semibold text-white">{extra.readingSizeLabel}</div>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-white/[0.05] p-1">
              {(['sm', 'md', 'lg'] as ReadingScale[]).map((scale) => {
                const active = readingScale === scale;
                const label = scale === 'sm' ? 'A-' : scale === 'md' ? 'A' : 'A+';
                return (
                  <button
                    key={scale}
                    type="button"
                    onClick={() => onChangeReadingScale(scale)}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-white text-[#0C0D10]'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Try Seamless Mid-Conversation Language Switch */}
        <div className="space-y-2.5 border-t border-white/[0.08] pt-5">
          <div className="text-xs font-semibold text-white">{t.trySwitchLanguageLabel}</div>
          <p className="text-[11px] leading-relaxed text-[#9CA3AF]">{t.trySwitchLanguageDesc}</p>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onQuickSwitchSend(lang.code)}
                title={SWITCH_TEST_LINES[lang.code]}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-white/30 hover:bg-white/[0.1] whitespace-nowrap shrink-0"
              >
                {lang.nativeName}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation Actions */}
        <div className="space-y-2 border-t border-white/[0.08] pt-5">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.clearChatButton}</span>
            </button>
          ) : (
            <div className="space-y-2 rounded-lg border border-white/10 bg-[#0C0D10] p-3">
              <p className="text-xs text-[#E4E4E7]">{t.clearChatConfirm}</p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-md px-2.5 py-1.5 text-xs text-[#A1A1AA] hover:bg-white/10"
                >
                  {t.cancelButton}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearChat();
                    setConfirmClear(false);
                  }}
                  className="rounded-md bg-[#DC2626] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#B91C1C]"
                >
                  {t.confirmButton}
                </button>
              </div>
            </div>
          )}

          {character.isCustom && onDeleteCharacter ? (
            <button
              type="button"
              onClick={onDeleteCharacter}
              className="w-full rounded-lg px-3 py-2 text-xs font-medium text-[#F87171] transition-colors hover:bg-red-500/10"
            >
              {t.deleteCharacterButton}
            </button>
          ) : null}
        </div>
      </div>
    </aside>
  );
}

export { SWITCH_TEST_LINES };
