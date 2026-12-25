import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import type {
  CharacterProfile,
  ConversationRecord,
  SupportedLanguage,
} from '../types/novera';
import {
  detectTextLanguage,
  getLanguageMeta,
  SUPPORTED_LANGUAGES,
} from '../lib/languageDetect';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { CharacterAvatar } from './CharacterAvatar';

interface LanguagesViewProps {
  uiLanguage: SupportedLanguage;
  onChangeUiLanguage: (lang: SupportedLanguage) => void;
  characters: CharacterProfile[];
  conversations: Record<string, ConversationRecord>;
  onResetConversationToAuto: (characterId: string) => void;
  onOpenCharacter: (characterId: string) => void;
}

const SANDBOX_SAMPLES: Array<{ label: string; text: string }> = [
  { label: 'العربية', text: '*تبتسم باستفزاز خفيف* "بجد هذا اللي عندك اليوم؟"' },
  { label: 'English', text: '*Leans back unbothered* "Tell me you actually have something interesting."' },
  { label: 'Français', text: '*Sourit en coin* "Sérieux, c’est tout ce que t’as ?"' },
  { label: 'Español', text: '*Se ríe sin filtro* "¡No me creo que hayas dicho eso!"' },
  { label: '한국어', text: '*피식 웃으며* "아니 진짜, 그게 다야?"' },
  { label: '日本語', text: '*ニヤッとして* "本気で言ってるの？面白すぎ。"' },
  { label: '中文', text: '*挑眉冷笑* "就这？我还以为你有多厉害。"' },
];

export function LanguagesView({
  uiLanguage,
  onChangeUiLanguage,
  characters,
  conversations,
  onResetConversationToAuto,
  onOpenCharacter,
}: LanguagesViewProps) {
  const t = UI_TRANSLATIONS[uiLanguage];
  const [sampleText, setSampleText] = useState(SANDBOX_SAMPLES[0].text);

  const detected = useMemo(
    () => detectTextLanguage(sampleText, uiLanguage),
    [sampleText, uiLanguage]
  );
  const detectedMeta = getLanguageMeta(detected.code);
  const confidenceText =
    detected.confidence === 'high'
      ? t.confidenceHigh
      : detected.confidence === 'medium'
        ? t.confidenceMedium
        : t.confidenceLow;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-10 px-4 py-8 md:px-8 md:py-10">
      <div className="max-w-3xl">
        <h1 className="text-balance text-2xl font-semibold tracking-tight text-white md:text-3xl">
          {t.languagesHeading}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{t.languagesSubheading}</p>
      </div>

      {/* Principles */}
      <section className="grid grid-cols-1 gap-6 border-y border-white/[0.08] py-6 md:grid-cols-3">
        <div>
          <h2 className="text-sm font-semibold text-white">{t.independentUiTitle}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">{t.independentUiBody}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">{t.autoDetectionTitle}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">{t.autoDetectionBody}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">{t.perConversationTitle}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">{t.perConversationBody}</p>
        </div>
      </section>

      {/* Live Auto-Detection Tester */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <h2 className="text-base font-semibold text-white">{t.autoDetectTestTitle}</h2>
          <div className="flex flex-wrap items-center gap-1.5">
            {SANDBOX_SAMPLES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setSampleText(s.text)}
                className="rounded-md bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-[#D4D4D8] transition-colors hover:bg-white/[0.12] hover:text-white whitespace-nowrap shrink-0"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={3}
          dir={detected.dir}
          data-script={detected.code}
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          placeholder={t.autoDetectTestPlaceholder}
          className="mt-4 w-full resize-none rounded-xl border border-white/10 bg-[#0C0D10] px-4 py-3 text-[15px] leading-relaxed text-white outline-none transition-colors focus:border-white/35"
        />

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A1A1AA]">
          <span>{t.autoDetectTestResult}:</span>
          <span className="font-semibold text-white">{detectedMeta.nativeName}</span>
          <span aria-hidden="true">·</span>
          <span>{detected.dir === 'rtl' ? t.rtlLabel : t.ltrLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{confidenceText}</span>
          {detected.isMixed ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{t.mixedScriptHint}</span>
            </>
          ) : null}
        </div>
      </section>

      {/* Independent UI Language Grid */}
      <section>
        <h2 className="mb-4 text-base font-semibold text-white">{t.uiLanguageLabel}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isActive = lang.code === uiLanguage;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeUiLanguage(lang.code)}
                className={`flex flex-col items-start rounded-xl border p-4 text-start transition-colors ${
                  isActive
                    ? 'border-white/40 bg-white/[0.08]'
                    : 'border-white/[0.08] bg-[#14161B] hover:border-white/20'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-base font-semibold text-white" data-script={lang.code}>
                    {lang.nativeName}
                  </span>
                  {isActive ? <Check className="h-4 w-4 text-white" /> : null}
                </div>
                <div className="mt-1.5 text-xs text-[#9CA3AF]">
                  {lang.dir === 'rtl' ? t.rtlLabel : t.ltrLabel}
                </div>
                <div
                  className={`mt-3 text-xs font-medium ${
                    isActive ? 'text-white' : 'text-[#A1A1AA]'
                  }`}
                >
                  {isActive ? t.activeLabel : t.setUiLanguageButton}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Per-Conversation Independence Table */}
      <section>
        <h2 className="mb-4 text-base font-semibold text-white">{t.perConversationTitle}</h2>
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#14161B]">
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] bg-white/[0.03] text-xs font-medium text-[#9CA3AF]">
                <th className="px-5 py-3 text-start">{t.characterColumn}</th>
                <th className="px-5 py-3 text-start">{t.currentModeColumn}</th>
                <th className="px-5 py-3 text-start">{t.lastDetectedColumn}</th>
                <th className="px-5 py-3 text-start">{t.messagesCountLabel}</th>
                <th className="px-5 py-3 text-end">{t.actionColumn}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {characters.map((char) => {
                const conv = conversations[char.id];
                const isPinned = conv && conv.replyLanguageMode !== 'auto';
                const modeLabel = isPinned
                  ? getLanguageMeta(conv.replyLanguageMode as SupportedLanguage).nativeName
                  : t.autoDetectLabel;
                const lastDetectedMeta = getLanguageMeta(conv?.lastDetectedLanguage ?? uiLanguage);
                return (
                  <tr key={char.id} className="hover:bg-white/[0.03]">
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => onOpenCharacter(char.id)}
                        className="flex items-center gap-3 text-start"
                      >
                        <CharacterAvatar character={char} size="xs" />
                        <span className="font-medium text-white">{char.name}</span>
                      </button>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#D4D4D8]">{modeLabel}</td>
                    <td className="px-5 py-3 text-xs text-[#A1A1AA]">
                      <span>{lastDetectedMeta.nativeName}</span>
                      <span className="mx-1.5 text-[#52525B]">·</span>
                      <span className="tabular-nums">{lastDetectedMeta.dir.toUpperCase()}</span>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#A1A1AA] tabular-nums">
                      {conv?.messages.length ?? 0}
                    </td>
                    <td className="px-5 py-3 text-end">
                      {isPinned ? (
                        <button
                          type="button"
                          onClick={() => onResetConversationToAuto(char.id)}
                          className="text-xs font-medium text-white hover:underline whitespace-nowrap"
                        >
                          {t.resetToAutoButton}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenCharacter(char.id)}
                          className="text-xs font-medium text-[#A1A1AA] hover:text-white whitespace-nowrap"
                        >
                          {t.openConversationButton}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
