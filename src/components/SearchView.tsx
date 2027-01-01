import { useMemo, useState } from 'react';
import { Globe, Lock, Pencil, Search, Sparkles, X } from 'lucide-react';
import type {
  CharacterProfile,
  CharacterUniverse,
  CharacterVisibility,
  ConversationRecord,
  SupportedLanguage,
} from '../types/novera';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  EXTRA_LABELS,
  getCategoryLabel,
  getUniverseLabel,
  getVisibilityLabel,
  LAUNCH_LABELS,
  STUDIO_UPGRADE_LABELS,
} from '../lib/extraLabels';
import { getLanguageMeta } from '../lib/languageDetect';
import { CharacterAvatar } from './CharacterAvatar';

interface SearchViewProps {
  characters: CharacterProfile[];
  conversations: Record<string, ConversationRecord>;
  uiLanguage: SupportedLanguage;
  onSelectCharacter: (characterId: string) => void;
  onEditCharacter: (character: CharacterProfile) => void;
}

const UNIVERSE_QUICK_FILTERS: CharacterUniverse[] = [
  'anime',
  'philosopher',
  'cartoon',
  'manhwa',
  'fantasy',
  'scifi',
  'mystery',
  'celebrity',
  'realistic',
];

const VISIBILITY_FILTERS: Array<'all' | CharacterVisibility> = ['all', 'public', 'private'];

const QUICK_MOOD_TAGS: Record<SupportedLanguage, string[]> = {
  ar: ['أنمي', 'فلاسفة', 'كرتون', 'ليفاي', 'غوجو', 'متحمس', 'بارد', 'فانتازيا', 'مانهوا'],
  en: ['Anime', 'Philosophers', 'Cartoon', 'Levi', 'Gojo', 'Fantasy', 'Sci-Fi', 'Manhwa'],
  fr: ['Anime', 'Philosophes', 'Cartoon', 'Levi', 'Gojo', 'Fantaisie', 'Manhwa'],
  es: ['Anime', 'Filósofos', 'Caricatura', 'Levi', 'Gojo', 'Fantasía', 'Manhwa'],
  ko: ['애니', '철학자', '카툰', '리바이', '고죠', '판타지', '만화'],
  ja: ['アニメ', '哲学者', 'カートゥーン', 'リヴァイ', '五条', 'ファンタジー'],
  zh: ['动漫', '哲学家', '动画卡通', '利威尔', '五条悟', '奇幻', '韩漫'],
};

function matchesDeepQuery(
  char: CharacterProfile,
  q: string,
  uiLanguage: SupportedLanguage
): boolean {
  if (!q) return true;
  const vis = char.visibility ?? 'public';
  const haystack = [
    char.name,
    ...Object.values(char.origin),
    ...Object.values(char.role),
    ...Object.values(char.scenario),
    ...Object.values(char.personality),
    ...(char.backstory ? Object.values(char.backstory) : []),
    ...(char.speechStyle ? Object.values(char.speechStyle) : []),
    ...char.traits.flatMap((tr) => Object.values(tr)),
    getUniverseLabel(char.universe, uiLanguage),
    getUniverseLabel(char.universe, 'en'),
    getUniverseLabel(char.universe, 'ar'),
    getCategoryLabel(char.category, uiLanguage),
    getCategoryLabel(char.category, 'en'),
    getCategoryLabel(char.category, 'ar'),
    getVisibilityLabel(vis, uiLanguage),
    vis,
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(q);
}

export function SearchView({
  characters,
  conversations,
  uiLanguage,
  onSelectCharacter,
  onEditCharacter,
}: SearchViewProps) {
  const t = UI_TRANSLATIONS[uiLanguage];
  const extra = EXTRA_LABELS[uiLanguage];
  const u = STUDIO_UPGRADE_LABELS[uiLanguage];
  const launch = LAUNCH_LABELS[uiLanguage];

  const [query, setQuery] = useState('');
  const [universe, setUniverse] = useState<'all' | CharacterUniverse>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | CharacterVisibility>('all');

  const quickTags = QUICK_MOOD_TAGS[uiLanguage] ?? QUICK_MOOD_TAGS.en;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return characters.filter((char) => {
      const charVis = char.visibility ?? 'public';
      if (universe !== 'all' && char.universe !== universe) return false;
      if (visibilityFilter !== 'all' && charVis !== visibilityFilter) return false;
      return matchesDeepQuery(char, q, uiLanguage);
    });
  }, [characters, query, universe, visibilityFilter, uiLanguage]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 md:px-8 md:py-10 md:pb-28">
      <div className="border-b border-purple-500/20 pb-6">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-purple-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{t.navSearch}</span>
        </div>
        <h1 className="mt-1.5 text-balance text-2xl font-semibold tracking-tight text-white md:text-3xl">
          {launch.searchHeading}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#B4AED0]">{launch.searchSubheading}</p>

        {/* Main Search Input */}
        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-xl">
            <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300/70 start-4" />
            <input
              type="text"
              dir="auto"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={extra.searchCharactersPlaceholder}
              className="h-12 w-full rounded-2xl border border-purple-500/30 bg-[#110D1B] ps-11 pe-10 text-sm text-white placeholder:text-[#7D749E] outline-none transition-colors focus:border-purple-400 focus:shadow-[0_0_24px_rgba(124,58,237,0.25)]"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={u.clearSearchLabel}
                className="absolute top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#9B93B8] hover:bg-purple-500/20 hover:text-white end-2.5"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-1 self-start rounded-xl border border-purple-500/20 bg-[#110D1B] p-1">
            {VISIBILITY_FILTERS.map((vis) => {
              const active = visibilityFilter === vis;
              return (
                <button
                  key={vis}
                  type="button"
                  onClick={() => setVisibilityFilter(vis)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white'
                      : 'text-[#A79EC7] hover:text-white'
                  }`}
                >
                  {vis === 'public' ? <Globe className="h-3.5 w-3.5" /> : null}
                  {vis === 'private' ? <Lock className="h-3.5 w-3.5" /> : null}
                  <span>{getVisibilityLabel(vis, uiLanguage)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Clickable Search Tags */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#9B93B8]">{launch.searchQuickTags}</span>
          {quickTags.map((tag) => {
            const active = query.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setQuery(active ? '' : tag)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-purple-400 bg-purple-600/35 text-white'
                    : 'border-purple-500/20 bg-[#130E22] text-purple-200/85 hover:border-purple-400/45 hover:text-white'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {/* World Filter Row */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setUniverse('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              universe === 'all'
                ? 'bg-white text-[#07060B]'
                : 'bg-purple-500/10 text-[#B4AED0] hover:bg-purple-500/20 hover:text-white'
            }`}
          >
            {getUniverseLabel('all', uiLanguage)}
          </button>
          {UNIVERSE_QUICK_FILTERS.map((uOpt) => {
            const active = universe === uOpt;
            return (
              <button
                key={uOpt}
                type="button"
                onClick={() => setUniverse(uOpt)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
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

      {/* Results Grid */}
      {results.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-purple-500/25 bg-[#110D1B] px-6 py-12 text-center text-sm text-[#B4AED0]">
          {extra.noCharactersMatch}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 md:gap-5">
          {results.map((char) => {
            const conv = conversations[char.id];
            const msgCount = conv?.messages.length ?? 0;
            const modeLabel =
              conv?.replyLanguageMode && conv.replyLanguageMode !== 'auto'
                ? getLanguageMeta(conv.replyLanguageMode).shortLabel
                : t.autoDetectShort;
            const isPrivate = (char.visibility ?? 'public') === 'private';
            const focusY = typeof char.imageFocus === 'number' ? char.imageFocus : 15;

            return (
              <article
                key={char.id}
                onClick={() => onSelectCharacter(char.id)}
                className="group relative flex aspect-[3/4] cursor-pointer flex-col justify-end overflow-hidden rounded-2xl border border-purple-500/20 bg-[#110D1B] transition-all hover:border-purple-400/60 hover:shadow-[0_14px_38px_rgba(124,58,237,0.22)]"
              >
                {char.avatarUrl ? (
                  <img
                    src={char.avatarUrl}
                    alt={char.name}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    style={{ objectPosition: `50% ${focusY}%` }}
                  />
                ) : (
                  <div
                    className="absolute inset-0 flex items-center justify-center"
                    style={{
                      background: `linear-gradient(155deg, ${char.accentColor}66 0%, #07060B 100%)`,
                    }}
                  >
                    <CharacterAvatar character={char} size="xl" />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#07060B]/95 via-[#07060B]/45 to-transparent" />

                <div className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
                  {isPrivate ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-black/65 px-2 py-1 text-[10px] font-medium text-amber-200 backdrop-blur-sm">
                      <Lock className="h-3 w-3" />
                      <span>{u.visibilityPrivate}</span>
                    </span>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditCharacter(char);
                    }}
                    title={u.editCharacterButton}
                    aria-label={u.editCharacterButton}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/60 text-purple-100 opacity-85 backdrop-blur-sm transition-all hover:bg-purple-600/80 hover:text-white group-hover:opacity-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="relative z-10 flex flex-col p-4">
                  <div className="text-[11px] font-medium text-purple-200/85">
                    {getUniverseLabel(char.universe, uiLanguage)}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {getCategoryLabel(char.category, uiLanguage)}
                  </div>
                  <h2 className="mt-0.5 truncate text-lg font-semibold text-white">
                    {char.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-purple-100/80">
                    {char.backstory?.[uiLanguage] || char.scenario[uiLanguage]}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-purple-400/20 pt-2.5 text-[11px] text-purple-200/80 tabular-nums">
                    <span>
                      {modeLabel} · {msgCount} {t.conversationCountLabel}
                    </span>
                    <span className="font-semibold text-purple-300 group-hover:text-white">
                      {t.openConversationButton}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
