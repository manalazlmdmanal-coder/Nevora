import { ArrowLeft, ArrowRight, MessageCircle, Plus, Sparkles } from 'lucide-react';
import type { CharacterProfile, SupportedLanguage } from '../types/novera';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { getCategoryLabel, getUniverseLabel, LAUNCH_LABELS } from '../lib/extraLabels';
import { getLanguageMeta } from '../lib/languageDetect';

const WELCOME_ARTWORK_URL = '/assets/aistudio/file_000000007e5091f482b4c5ce91b9fe85_74bc923a.png';

interface WelcomeCoverProps {
  uiLanguage: SupportedLanguage;
  featuredCharacters: CharacterProfile[];
  onEnter: () => void;
  onStartCharacter: (characterId: string) => void;
  onOpenCreateCharacter: () => void;
}

export function WelcomeCover({
  uiLanguage,
  featuredCharacters,
  onEnter,
  onStartCharacter,
  onOpenCreateCharacter,
}: WelcomeCoverProps) {
  const t = UI_TRANSLATIONS[uiLanguage];
  const launch = LAUNCH_LABELS[uiLanguage];
  const isRtl = getLanguageMeta(uiLanguage).dir === 'rtl';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div
      className="fixed inset-0 z-50 flex min-h-dvh flex-col justify-between overflow-y-auto bg-[#07060B]"
      role="dialog"
      aria-modal="true"
      aria-label={launch.welcomeTitle}
    >
      {/* Animated Full-Screen Attached NOVERA Cover Artwork */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <img
          src={WELCOME_ARTWORK_URL}
          alt="NOVERA — Your Story, Your World."
          referrerPolicy="no-referrer"
          className="animate-hero-cover h-full w-full object-cover object-[50%_38%] opacity-90"
        />
        <div className="animate-float-soft absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-[#7C3AED]/20 blur-[110px]" />
        <div className="animate-float-soft absolute bottom-16 end-1/4 h-64 w-64 rounded-full bg-[#A855F7]/20 blur-[110px]" />
        {/* Soft top vignette + deep obsidian bottom dock scrim leaving the center artwork unobstructed */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#07060B]/65 via-transparent via-35% to-[#07060B]" />
        <div className="absolute inset-x-0 bottom-0 h-[54%] bg-gradient-to-t from-[#07060B] via-[#07060B]/88 to-transparent" />
      </div>

      {/* Minimal Top Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-5 md:px-10 md:pt-7">
        <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-[#0D0817]/75 px-3 py-1.5 text-[11px] font-medium text-purple-200 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-purple-300" />
          <span>{launch.freePlanTitle}</span>
        </div>

        <button
          type="button"
          onClick={onEnter}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-purple-400/35 bg-[#120D20]/80 px-3.5 py-1.5 text-xs font-medium text-purple-100 backdrop-blur-md transition-colors hover:border-purple-300/60 hover:bg-purple-600/30"
        >
          <span>{launch.enterAppButton}</span>
          <ArrowIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Spacer leaving NOVERA center illustration (moon, castle, title, cat, crystal orb) clear */}
      <div className="min-h-[34dvh] sm:min-h-[38dvh]" />

      {/* Bottom Interactive Entry & Featured Strip */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 pb-6 pt-2 md:px-10 md:pb-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-xl text-xs leading-relaxed text-purple-100/85 sm:text-sm">
            {launch.welcomeSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onEnter}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#8B5CF6] to-[#9333EA] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(124,58,237,0.58)] transition-all hover:brightness-110 active:scale-[0.99]"
            >
              <span>{launch.enterAppButton}</span>
              <ArrowIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                onEnter();
                onOpenCreateCharacter();
              }}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-purple-400/35 bg-[#130E22]/90 px-4 py-2.5 text-sm font-medium text-purple-100 backdrop-blur-md transition-colors hover:border-purple-300/60 hover:bg-purple-500/20 hover:text-white"
            >
              <Plus className="h-4 w-4 text-purple-300" />
              <span>{t.createCharacterButton}</span>
            </button>
          </div>
        </div>

        {/* Featured Quick-Start Characters */}
        <div>
          <div className="mb-2.5 text-xs font-semibold tracking-wide text-purple-200/85">
            {launch.featuredTitle}
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {featuredCharacters.slice(0, 3).map((char) => {
              const focusY = typeof char.imageFocus === 'number' ? char.imageFocus : 15;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => onStartCharacter(char.id)}
                  className="group flex min-h-[72px] items-center gap-3 rounded-2xl border border-purple-400/25 bg-[#110C1E]/88 p-2.5 text-start backdrop-blur-xl transition-all hover:border-purple-300/60 hover:bg-[#19112C]"
                >
                  <div className="h-14 w-12 shrink-0 overflow-hidden rounded-xl border border-purple-400/25 bg-[#07060B]">
                    {char.avatarUrl ? (
                      <img
                        src={char.avatarUrl}
                        alt={char.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        style={{ objectPosition: `50% ${focusY}%` }}
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[10.5px] font-medium text-purple-300/85">
                      {getUniverseLabel(char.universe, uiLanguage)} ·{' '}
                      {getCategoryLabel(char.category, uiLanguage)}
                    </div>
                    <div className="mt-0.5 truncate text-sm font-semibold text-white">
                      {char.name}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-[11px] text-purple-100/75">
                      {char.role[uiLanguage]}
                    </div>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-600/25 text-purple-200 transition-colors group-hover:bg-purple-600 group-hover:text-white">
                    <MessageCircle className="h-4 w-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="text-[11px] text-purple-200/70">{launch.freePlanDesc}</div>
      </div>
    </div>
  );
}

