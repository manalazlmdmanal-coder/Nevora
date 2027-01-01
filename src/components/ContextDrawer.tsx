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
  LAUNCH_LABELS,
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
  en: '*Smiles a little* "Let us keep talking in easy English with your same style."',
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
  const launch = LAUNCH_LABELS[uiLanguage];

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
    <aside className="flex h-full flex-col overflow-y-auto bg-[#0E0A18] text-[#F5F3FF]">
      <div className="flex items-center justify-between border-b border-purple-500/20 px-5 py-3.5">
        <h2 className="text-xs font-semibold text-white">{t.contextPanelTitle}</h2>
        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A79EC7] hover:bg-purple-500/15 hover:text-white lg:hidden"
            aria-label={t.hideContextButton}
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="space-y-6 p-5 pb-20 lg:pb-6">
        {/* Identity Summary + Edit Image/Scenario */}
        <div className="space-y-3">
          <div className="flex items-start gap-3.5">
            <CharacterAvatar character={character} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] text-[#9B93B8]">
                <span>{getUniverseLabel(character.universe, uiLanguage)}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  {isPrivate ? (
                    <Lock className="h-3 w-3 text-amber-300" />
                  ) : (
                    <Globe className="h-3 w-3 text-purple-300" />
                  )}
                  <span>{getVisibilityLabel(character.visibility ?? 'public', uiLanguage)}</span>
                </span>
              </div>
              <div className="mt-0.5 text-lg font-semibold text-white">{character.name}</div>
              <div className="mt-0.5 text-xs text-purple-200/85">{character.origin[uiLanguage]}</div>
              {moodLabel ? (
                <div className="mt-1 text-[11px] text-[#B4AED0]">
                  {extra.moodPrefix}{' '}
                  <span className="font-medium text-white">{moodLabel}</span>
                </div>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={onEditCharacter}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-purple-500/25 bg-[#150F26] px-3 py-2 text-xs font-medium text-purple-100 transition-colors hover:border-purple-400/50 hover:bg-purple-600/20 hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>{u.editCharacterButton}</span>
          </button>
        </div>

        {/* Exact Opening Scene / Events */}
        <div className="space-y-2 border-t border-purple-500/15 pt-5">
          <div className="text-xs font-semibold text-white">{sceneLabels.sceneBannerLabel}</div>
          <p className="text-xs leading-[1.75] text-[#D7D2EE]">
            {character.scenario[uiLanguage]}
          </p>
        </div>

        {/* Backstory & Speech Style */}
        {character.backstory?.[uiLanguage] || character.speechStyle?.[uiLanguage] ? (
          <div className="space-y-3 border-t border-purple-500/15 pt-5">
            {character.backstory?.[uiLanguage] ? (
              <div className="space-y-1">
                <div className="text-xs font-semibold text-white">{launch.backstoryLabel}</div>
                <p className="text-xs leading-[1.75] text-[#B4AED0]">
                  {character.backstory[uiLanguage]}
                </p>
              </div>
            ) : null}
            {character.speechStyle?.[uiLanguage] ? (
              <div className="space-y-1">
                <div className="text-xs font-semibold text-white">{launch.speechStyleLabel}</div>
                <p className="text-xs leading-[1.75] text-[#B4AED0]">
                  {character.speechStyle[uiLanguage]}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Personality & Traits */}
        <div className="space-y-2 border-t border-purple-500/15 pt-5">
          <div className="text-xs font-semibold text-white">{t.personalityLabel}</div>
          <p className="text-xs leading-[1.75] text-[#B4AED0]">
            {character.personality[uiLanguage]}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs text-[#9B93B8]">
            {character.traits.map((trait, idx) => (
              <span key={idx} className="inline-flex items-center gap-2">
                {idx > 0 ? <span aria-hidden="true">·</span> : null}
                <span>{trait[uiLanguage]}</span>
              </span>
            ))}
          </div>
        </div>

        {/* User Persona */}
        <div className="space-y-2 border-t border-purple-500/15 pt-5">
          <div className="text-xs font-semibold text-white">{u.personaLabel}</div>
          <textarea
            rows={2}
            dir="auto"
            value={draftPersona}
            onChange={(e) => setDraftPersona(e.target.value)}
            placeholder={u.personaPlaceholder}
            className="w-full resize-none rounded-xl border border-purple-500/20 bg-[#07060B] px-3 py-2 text-xs leading-relaxed text-white placeholder:text-[#7D749E] outline-none focus:border-purple-400"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSavePersona}
              className="rounded-lg bg-purple-600/30 px-3 py-1 text-[11px] font-medium text-purple-100 transition-colors hover:bg-purple-600/50"
            >
              {savedPersona ? t.memorySavedLabel : t.saveMemoryButton}
            </button>
          </div>
        </div>

        {/* Long-Term Shared Cross-Language Memory */}
        <div className="space-y-2.5 border-t border-purple-500/15 pt-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">{t.sharedMemoryLabel}</span>
            <span className="text-[10.5px] text-[#9B93B8] tabular-nums">
              {memoryCount}/80
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-[#9B93B8]">
            {u.memoryActiveHint.replace('{count}', String(memoryCount))}
          </p>
          <textarea
            rows={4}
            dir="auto"
            value={draftMemory}
            onChange={(e) => setDraftMemory(e.target.value)}
            placeholder={t.sharedMemoryPlaceholder}
            className="w-full resize-y rounded-xl border border-purple-500/20 bg-[#07060B] px-3 py-2.5 text-xs leading-relaxed text-white placeholder:text-[#7D749E] outline-none transition-colors focus:border-purple-400"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={isSummarizingMemory || conversation.messages.length < 2}
              onClick={onSummarizeMemory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/25 bg-[#150F26] px-2.5 py-1.5 text-[11px] font-medium text-purple-100 transition-colors hover:bg-purple-600/25 disabled:opacity-40 whitespace-nowrap"
            >
              <Sparkles className="h-3 w-3 text-purple-300" />
              <span>{isSummarizingMemory ? u.autoMemoryLoading : u.autoMemoryButton}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveMemory}
              className="shrink-0 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-3 py-1.5 text-xs font-medium text-white transition-all hover:brightness-110 whitespace-nowrap"
            >
              {savedNotice ? t.memorySavedLabel : t.saveMemoryButton}
            </button>
          </div>
        </div>

        {/* Age & Interaction Tone (Standard Under-18 vs 18+ Emotional Intimacy) */}
        <div className="space-y-2.5 border-t border-purple-500/15 pt-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">{ageLabels.sectionTitle}</span>
            <span
              className={`rounded-md px-2 py-0.5 text-[10.5px] font-medium ${
                ageTier === 'adult18'
                  ? 'bg-rose-500/20 text-rose-200'
                  : 'bg-purple-500/20 text-purple-200'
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
              className={`flex flex-col items-start rounded-xl px-3 py-2 text-start transition-colors ${
                ageTier === 'standard'
                  ? 'bg-purple-600/25 text-white ring-1 ring-purple-400/40'
                  : 'bg-purple-500/[0.06] text-[#B4AED0] hover:bg-purple-500/15 hover:text-white'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2 text-xs font-medium">
                <span>{ageLabels.standardTitle}</span>
                {ageTier === 'standard' ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
              </div>
              <span className="mt-0.5 text-[11px] leading-relaxed text-[#9B93B8]">
                {ageLabels.standardDesc}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (ageTier === 'adult18') return;
                setConfirmAdultPrompt(true);
              }}
              className={`flex flex-col items-start rounded-xl px-3 py-2 text-start transition-colors ${
                ageTier === 'adult18'
                  ? 'border border-rose-400/35 bg-rose-500/15 text-white'
                  : 'bg-purple-500/[0.06] text-[#B4AED0] hover:bg-purple-500/15 hover:text-white'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2 text-xs font-medium">
                <span>{ageLabels.adultTitle}</span>
                {ageTier === 'adult18' ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-rose-300" />
                ) : null}
              </div>
              <span className="mt-0.5 text-[11px] leading-relaxed text-[#9B93B8]">
                {ageLabels.adultDesc}
              </span>
            </button>
          </div>

          {confirmAdultPrompt ? (
            <div className="space-y-2.5 rounded-xl border border-rose-400/30 bg-[#07060B] p-3">
              <div className="text-xs font-semibold text-rose-200">{ageLabels.confirmTitle}</div>
              <p className="text-[11px] leading-relaxed text-[#D7D2EE]">{ageLabels.confirmBody}</p>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmAdultPrompt(false);
                    onChangeAgeTier('standard');
                  }}
                  className="rounded-md px-2.5 py-1.5 text-xs text-[#A79EC7] hover:bg-purple-500/15"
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
        <div className="space-y-2.5 border-t border-purple-500/15 pt-5">
          <div className="text-xs font-semibold text-white">{extra.narrativeStyleLabel}</div>
          <div className="grid grid-cols-1 gap-1.5">
            {(['story', 'balanced', 'casual'] as NarrativeStyle[]).map((style) => {
              const active = conversation.narrativeStyle === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => onChangeNarrativeStyle(style)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-purple-600/25 text-white ring-1 ring-purple-400/40'
                      : 'bg-purple-500/[0.06] text-[#B4AED0] hover:bg-purple-500/15 hover:text-white'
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
        <div className="space-y-3 border-t border-purple-500/15 pt-5">
          <button
            type="button"
            onClick={onToggleBackdrop}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
              chatBackdropEnabled
                ? 'bg-purple-600/25 text-white ring-1 ring-purple-400/40'
                : 'bg-purple-500/[0.06] text-[#B4AED0] hover:bg-purple-500/15 hover:text-white'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <ImageIcon className="h-3.5 w-3.5 text-purple-300" />
              <span>{u.backdropToggleLabel}</span>
            </span>
            <span className="text-[11px]">{chatBackdropEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <div>
            <div className="mb-2 text-xs font-semibold text-white">{extra.readingSizeLabel}</div>
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-purple-500/15 bg-[#07060B] p-1">
              {(['sm', 'md', 'lg'] as ReadingScale[]).map((scale) => {
                const active = readingScale === scale;
                const label = scale === 'sm' ? 'A-' : scale === 'md' ? 'A' : 'A+';
                return (
                  <button
                    key={scale}
                    type="button"
                    onClick={() => onChangeReadingScale(scale)}
                    className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white'
                        : 'text-[#A79EC7] hover:text-white'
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
        <div className="space-y-2.5 border-t border-purple-500/15 pt-5">
          <div className="text-xs font-semibold text-white">{t.trySwitchLanguageLabel}</div>
          <p className="text-[11px] leading-relaxed text-[#9B93B8]">{t.trySwitchLanguageDesc}</p>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onQuickSwitchSend(lang.code)}
                title={SWITCH_TEST_LINES[lang.code]}
                className="rounded-lg border border-purple-500/20 bg-[#150F26] px-2.5 py-1.5 text-xs font-medium text-purple-100 transition-colors hover:border-purple-400/50 hover:bg-purple-600/25 whitespace-nowrap shrink-0"
              >
                {lang.nativeName}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation Actions */}
        <div className="space-y-2 border-t border-purple-500/15 pt-5">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-purple-500/20 px-3 py-2 text-xs font-medium text-[#B4AED0] transition-colors hover:bg-purple-500/15 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.clearChatButton}</span>
            </button>
          ) : (
            <div className="space-y-2 rounded-xl border border-purple-500/20 bg-[#07060B] p-3">
              <p className="text-xs text-[#E5E0FA]">{t.clearChatConfirm}</p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-md px-2.5 py-1.5 text-xs text-[#A79EC7] hover:bg-purple-500/15"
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
              className="w-full rounded-xl px-3 py-2 text-xs font-medium text-[#F87171] transition-colors hover:bg-red-500/10"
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
