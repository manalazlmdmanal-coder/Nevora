import { useMemo, useState } from 'react';
import {
  Check,
  Globe,
  Image as ImageIcon,
  LogOut,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import type {
  AgeTier,
  CharacterProfile,
  ConversationRecord,
  ReadingScale,
  SupportedLanguage,
} from '../types/novera';
import {
  detectTextLanguage,
  getLanguageMeta,
  SUPPORTED_LANGUAGES,
} from '../lib/languageDetect';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  AGE_MODE_LABELS,
  EXTRA_LABELS,
  LAUNCH_LABELS,
  STUDIO_UPGRADE_LABELS,
} from '../lib/extraLabels';
import type { FirebaseUser } from '../lib/firebase';
import { CharacterAvatar } from './CharacterAvatar';

interface AccountViewProps {
  uiLanguage: SupportedLanguage;
  onChangeUiLanguage: (lang: SupportedLanguage) => void;
  user: FirebaseUser | null;
  authLoading?: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  readingScale: ReadingScale;
  onChangeReadingScale: (scale: ReadingScale) => void;
  ageTier: AgeTier;
  onChangeAgeTier: (tier: AgeTier) => void;
  chatBackdropEnabled: boolean;
  onToggleBackdrop: () => void;
  replyChoicesEnabled: boolean;
  onToggleReplyChoices: () => void;
  characters: CharacterProfile[];
  conversations: Record<string, ConversationRecord>;
  onResetConversationToAuto: (characterId: string) => void;
  onOpenCharacter: (characterId: string) => void;
  onOpenGoogleChat: () => void;
  personasCount?: number;
  onOpenPersonas?: () => void;
}

const SANDBOX_SAMPLES: Array<{ label: string; text: string }> = [
  { label: 'العربية', text: '*يبتسمُ باستفزازٍ خفيف* "حقاً؟ أهذا كلّ ما لديك الآن؟"' },
  { label: 'English', text: '*Leans back unbothered* "Tell me you actually have something interesting."' },
  { label: 'Français', text: '*Sourit en coin* "Sérieux, c’est tout ce que t’as ?"' },
  { label: 'Español', text: '*Se ríe sin filtro* "¡No me creo que hayas dicho eso!"' },
  { label: '한국어', text: '*피식 웃으며* "아니 진짜, 그게 다야?"' },
  { label: '日本語', text: '*ニヤッとして* "本気で言ってるの？面白すぎ。"' },
  { label: '中文', text: '*挑眉冷笑* "就这？我还以为你有多厉害。"' },
];

export function AccountView({
  uiLanguage,
  onChangeUiLanguage,
  user,
  authLoading = false,
  onSignIn,
  onSignOut,
  readingScale,
  onChangeReadingScale,
  ageTier,
  onChangeAgeTier,
  chatBackdropEnabled,
  onToggleBackdrop,
  replyChoicesEnabled,
  onToggleReplyChoices,
  characters,
  conversations,
  onResetConversationToAuto,
  onOpenCharacter,
  onOpenGoogleChat,
  personasCount = 0,
  onOpenPersonas,
}: AccountViewProps) {
  const t = UI_TRANSLATIONS[uiLanguage];
  const launch = LAUNCH_LABELS[uiLanguage];
  const extra = EXTRA_LABELS[uiLanguage];
  const u = STUDIO_UPGRADE_LABELS[uiLanguage];
  const ageLabels = AGE_MODE_LABELS[uiLanguage];

  const [sampleText, setSampleText] = useState(SANDBOX_SAMPLES[0].text);
  const [confirmAdultPrompt, setConfirmAdultPrompt] = useState(false);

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

  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || '';

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 pb-28 pt-6 md:px-8 md:py-10 md:pb-28">
      {/* Header */}
      <div className="border-b border-purple-500/20 pb-6">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-purple-300">
          <User className="h-3.5 w-3.5" />
          <span>{t.navAccount}</span>
        </div>
        <h1 className="mt-1.5 text-balance text-2xl font-semibold tracking-tight text-white md:text-3xl">
          {launch.accountHeading}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#B4AED0]">{launch.accountSubheading}</p>
      </div>

      {/* Free Core Plan + Account Card */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-purple-400/30 bg-gradient-to-br from-[#1C1233] via-[#120D22] to-[#0A0714] p-5 shadow-[0_12px_40px_rgba(124,58,237,0.16)]">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-purple-300">
              <Sparkles className="h-4 w-4" />
              <span>NOVERA</span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-white">{launch.freePlanTitle}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-purple-100/80">
              {launch.freePlanDesc}
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            {onOpenPersonas ? (
              <button
                type="button"
                onClick={onOpenPersonas}
                className="flex w-full items-center justify-between rounded-xl border border-purple-400/35 bg-[#19112E] px-4 py-3 text-start text-xs font-semibold text-white transition-colors hover:border-purple-300/60 hover:bg-purple-600/25"
              >
                <span className="inline-flex items-center gap-2.5">
                  <User className="h-4 w-4 text-purple-300" />
                  <span>{uiLanguage === 'ar' ? 'هويّاتي في الدردشة (لكل محادثة هوية)' : 'Chat Personas'}</span>
                </span>
                <span className="text-purple-300 tabular-nums">{personasCount}</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={onOpenGoogleChat}
              className="flex w-full items-center justify-between rounded-xl border border-purple-400/30 bg-[#140E26]/85 px-4 py-3 text-start text-xs font-semibold text-white transition-colors hover:border-purple-300/60 hover:bg-purple-600/25"
            >
              <span className="inline-flex items-center gap-2.5">
                <MessagesSquare className="h-4 w-4 text-purple-300" />
                <span>{launch.openGoogleChatCard}</span>
              </span>
              <span className="text-purple-300">{t.navGoogleChat}</span>
            </button>
          </div>
        </div>

        {/* Google Cloud Sync Profile */}
        <div className="flex flex-col justify-between rounded-2xl border border-purple-500/20 bg-[#100C1C] p-5">
          {user ? (
            <>
              <div className="flex items-center gap-3.5">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={firstName || 'User'}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 rounded-2xl object-cover ring-2 ring-purple-400/40"
                  />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600/30 text-lg font-semibold text-white ring-1 ring-purple-400/40">
                    {(firstName || 'N').charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-semibold text-white">
                    {user.displayName || firstName}
                  </div>
                  <div className="truncate text-xs text-[#B4AED0]">{user.email}</div>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{t.sharedMemoryLabel}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-purple-500/25 bg-[#171128] px-4 text-xs font-semibold text-purple-100 transition-colors hover:border-purple-400/50 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                <span>{uiLanguage === 'ar' ? 'تسجيل الخروج' : 'Sign out'}</span>
              </button>
            </>
          ) : (
            <>
              <div>
                <h2 className="text-base font-semibold text-white">
                  {uiLanguage === 'ar' ? 'الحساب والمزامنة السحابية' : 'Cloud Account & Sync'}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#B4AED0]">
                  {uiLanguage === 'ar'
                    ? 'سجّل الدخول بحساب غوغل لحفظ شخصياتك ومحادثاتك ومزامنتها عبر جميع أجهزتك.'
                    : 'Sign in with Google to save your custom characters and chat history across devices.'}
                </p>
              </div>
              <button
                type="button"
                disabled={authLoading}
                onClick={onSignIn}
                className="mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(124,58,237,0.4)] transition-all hover:brightness-110 disabled:opacity-60"
              >
                <User className="h-4 w-4" />
                <span>
                  {authLoading
                    ? uiLanguage === 'ar'
                      ? 'جارٍ تسجيل الدخول…'
                      : 'Signing in…'
                    : uiLanguage === 'ar'
                      ? 'تسجيل الدخول عبر غوغل'
                      : 'Sign in with Google'}
                </span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* Experience & Reading Controls */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Reply Choices + Backdrop + Reading Scale */}
        <div className="space-y-4 rounded-2xl border border-purple-500/20 bg-[#100C1C] p-5">
          <h2 className="text-sm font-semibold text-white">{launch.brandSubtitle}</h2>

          <button
            type="button"
            onClick={onToggleReplyChoices}
            className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-xs font-medium transition-colors ${
              replyChoicesEnabled
                ? 'border-purple-400/50 bg-purple-600/20 text-white'
                : 'border-purple-500/15 bg-[#0A0712] text-[#B4AED0] hover:text-white'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-300" />
              <span>{launch.replyChoicesToggle}</span>
            </span>
            <span className="font-semibold text-purple-200">
              {replyChoicesEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleBackdrop}
            className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-xs font-medium transition-colors ${
              chatBackdropEnabled
                ? 'border-purple-400/50 bg-purple-600/20 text-white'
                : 'border-purple-500/15 bg-[#0A0712] text-[#B4AED0] hover:text-white'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-purple-300" />
              <span>{u.backdropToggleLabel}</span>
            </span>
            <span className="font-semibold text-purple-200">
              {chatBackdropEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <div>
            <div className="mb-2 text-xs font-medium text-purple-100">{extra.readingSizeLabel}</div>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-purple-500/15 bg-[#0A0712] p-1">
              {(['sm', 'md', 'lg'] as ReadingScale[]).map((scale) => {
                const active = readingScale === scale;
                const label = scale === 'sm' ? 'A-' : scale === 'md' ? 'A' : 'A+';
                return (
                  <button
                    key={scale}
                    type="button"
                    onClick={() => onChangeReadingScale(scale)}
                    className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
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

        {/* Age Mode */}
        <div className="space-y-3 rounded-2xl border border-purple-500/20 bg-[#100C1C] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">{ageLabels.sectionTitle}</h2>
            <span
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                ageTier === 'adult18'
                  ? 'bg-rose-500/20 text-rose-200'
                  : 'bg-purple-500/20 text-purple-200'
              }`}
            >
              {ageTier === 'adult18' ? ageLabels.badgeAdult : ageLabels.badgeStandard}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirmAdultPrompt(false);
                onChangeAgeTier('standard');
              }}
              className={`flex flex-col items-start rounded-xl border px-3.5 py-3 text-start transition-colors ${
                ageTier === 'standard'
                  ? 'border-purple-400/50 bg-purple-600/20 text-white'
                  : 'border-purple-500/15 bg-[#0A0712] text-[#B4AED0] hover:text-white'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2 text-xs font-semibold">
                <span>{ageLabels.standardTitle}</span>
                {ageTier === 'standard' ? <Check className="h-3.5 w-3.5" /> : null}
              </div>
              <span className="mt-1 text-[11px] leading-relaxed text-[#9B93B8]">
                {ageLabels.standardDesc}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (ageTier === 'adult18') return;
                setConfirmAdultPrompt(true);
              }}
              className={`flex flex-col items-start rounded-xl border px-3.5 py-3 text-start transition-colors ${
                ageTier === 'adult18'
                  ? 'border-rose-400/45 bg-rose-500/15 text-white'
                  : 'border-purple-500/15 bg-[#0A0712] text-[#B4AED0] hover:text-white'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2 text-xs font-semibold">
                <span>{ageLabels.adultTitle}</span>
                {ageTier === 'adult18' ? <Check className="h-3.5 w-3.5 text-rose-300" /> : null}
              </div>
              <span className="mt-1 text-[11px] leading-relaxed text-[#9B93B8]">
                {ageLabels.adultDesc}
              </span>
            </button>
          </div>

          {confirmAdultPrompt ? (
            <div className="space-y-2.5 rounded-xl border border-rose-400/35 bg-[#0A0712] p-3.5">
              <div className="text-xs font-semibold text-rose-200">{ageLabels.confirmTitle}</div>
              <p className="text-[11px] leading-relaxed text-purple-100/80">{ageLabels.confirmBody}</p>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmAdultPrompt(false);
                    onChangeAgeTier('standard');
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs text-[#A79EC7] hover:bg-purple-500/15"
                >
                  {ageLabels.confirmNo}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmAdultPrompt(false);
                    onChangeAgeTier('adult18');
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  {ageLabels.confirmYes}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Integrated App Language System (Formerly Standalone Tab) */}
      <section className="space-y-6 border-t border-purple-500/20 pt-8">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-purple-300">
            <Globe className="h-3.5 w-3.5" />
            <span>{t.uiLanguageLabel}</span>
          </div>
          <h2 className="mt-1 text-xl font-semibold text-white">{launch.systemLanguageTitle}</h2>
          <p className="mt-1 text-sm text-[#B4AED0]">{launch.systemLanguageDesc}</p>
        </div>

        {/* Independent UI Language Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isActive = lang.code === uiLanguage;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeUiLanguage(lang.code)}
                className={`flex flex-col items-start rounded-xl border p-4 text-start transition-all ${
                  isActive
                    ? 'border-purple-400 bg-gradient-to-br from-[#7C3AED]/25 to-[#150E26]'
                    : 'border-purple-500/20 bg-[#100C1C] hover:border-purple-400/50'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-base font-semibold text-white" data-script={lang.code}>
                    {lang.nativeName}
                  </span>
                  {isActive ? <Check className="h-4 w-4 text-purple-300" /> : null}
                </div>
                <div className="mt-1.5 text-xs text-[#9B93B8]">
                  {lang.dir === 'rtl' ? t.rtlLabel : t.ltrLabel}
                </div>
                <div
                  className={`mt-3 text-xs font-medium ${
                    isActive ? 'text-purple-200' : 'text-[#A79EC7]'
                  }`}
                >
                  {isActive ? t.activeLabel : t.setUiLanguageButton}
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Auto-Detection Tester */}
        <div className="rounded-2xl border border-purple-500/20 bg-[#100C1C] p-5 sm:p-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <h3 className="text-sm font-semibold text-white">{t.autoDetectTestTitle}</h3>
            <div className="flex flex-wrap items-center gap-1.5">
              {SANDBOX_SAMPLES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSampleText(s.text)}
                  className="rounded-lg border border-purple-500/20 bg-[#161028] px-2.5 py-1 text-xs font-medium text-purple-100 transition-colors hover:border-purple-400/50 hover:text-white whitespace-nowrap shrink-0"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={2}
            dir={detected.dir}
            data-script={detected.code}
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            placeholder={t.autoDetectTestPlaceholder}
            className="mt-4 w-full resize-none rounded-xl border border-purple-500/20 bg-[#07060B] px-4 py-3 text-[15px] leading-relaxed text-white outline-none transition-colors focus:border-purple-400"
          />

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#B4AED0]">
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
        </div>

        {/* Per-Conversation Independence Table */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">{t.perConversationTitle}</h3>
          <div className="overflow-x-auto rounded-2xl border border-purple-500/20 bg-[#100C1C]">
            <table className="w-full min-w-[640px] text-start text-sm">
              <thead>
                <tr className="border-b border-purple-500/15 bg-purple-500/10 text-xs font-medium text-[#B4AED0]">
                  <th className="px-5 py-3 text-start">{t.characterColumn}</th>
                  <th className="px-5 py-3 text-start">{t.currentModeColumn}</th>
                  <th className="px-5 py-3 text-start">{t.lastDetectedColumn}</th>
                  <th className="px-5 py-3 text-start">{t.messagesCountLabel}</th>
                  <th className="px-5 py-3 text-end">{t.actionColumn}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/10">
                {characters.map((char) => {
                  const conv = conversations[char.id];
                  const isPinned = conv && conv.replyLanguageMode !== 'auto';
                  const modeLabel = isPinned
                    ? getLanguageMeta(conv.replyLanguageMode as SupportedLanguage).nativeName
                    : t.autoDetectLabel;
                  const lastDetectedMeta = getLanguageMeta(conv?.lastDetectedLanguage ?? uiLanguage);
                  return (
                    <tr key={char.id} className="hover:bg-purple-500/[0.06]">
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
                      <td className="px-5 py-3 text-xs text-purple-100">{modeLabel}</td>
                      <td className="px-5 py-3 text-xs text-[#B4AED0]">
                        <span>{lastDetectedMeta.nativeName}</span>
                        <span className="mx-1.5 text-purple-500/60">·</span>
                        <span className="tabular-nums">{lastDetectedMeta.dir.toUpperCase()}</span>
                      </td>
                      <td className="px-5 py-3 text-xs text-[#B4AED0] tabular-nums">
                        {conv?.messages.length ?? 0}
                      </td>
                      <td className="px-5 py-3 text-end">
                        {isPinned ? (
                          <button
                            type="button"
                            onClick={() => onResetConversationToAuto(char.id)}
                            className="text-xs font-medium text-purple-300 hover:underline whitespace-nowrap"
                          >
                            {t.resetToAutoButton}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOpenCharacter(char.id)}
                            className="text-xs font-medium text-[#A79EC7] hover:text-white whitespace-nowrap"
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
        </div>
      </section>
    </main>
  );
}
