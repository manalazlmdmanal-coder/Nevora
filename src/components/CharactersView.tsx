import { useMemo, useState } from 'react';
import { Globe, Lock, Pencil, Play, Plus, Search, Sparkles, X } from 'lucide-react';
import heroCover from '../assets/images/novera_hero_cover_1798289429777.jpg';
import type {
  CharacterCategory,
  CharacterProfile,
  CharacterUniverse,
  CharacterVisibility,
  ConversationRecord,
  SupportedLanguage,
} from '../types/novera';
import { getLanguageMeta } from '../lib/languageDetect';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  EXTRA_LABELS,
  getCategoryLabel,
  getUniverseLabel,
  getVisibilityLabel,
  LAUNCH_LABELS,
  STUDIO_UPGRADE_LABELS,
} from '../lib/extraLabels';
import { CharacterAvatar } from './CharacterAvatar';

interface CharactersViewProps {
  characters: CharacterProfile[];
  conversations: Record<string, ConversationRecord>;
  uiLanguage: SupportedLanguage;
  onSelectCharacter: (characterId: string) => void;
  onOpenCreateModal: () => void;
  onEditCharacter: (character: CharacterProfile) => void;
  onShowWelcome?: () => void;
}

const UNIVERSE_FILTERS: Array<'all' | CharacterUniverse> = [
  'all',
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

const ARCHETYPE_FILTERS: Array<'all' | CharacterCategory> = [
  'all',
  'cold',
  'fiery',
  'chaotic',
  'calm',
  'teasing',
];

const VISIBILITY_FILTERS: Array<'all' | CharacterVisibility> = ['all', 'public', 'private'];

function matchesCharacterQuery(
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
    vis === 'private' ? 'خاصة' : 'عامة',
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(q);
}

export function CharactersView({
  characters,
  conversations,
  uiLanguage,
  onSelectCharacter,
  onOpenCreateModal,
  onEditCharacter,
  onShowWelcome,
}: CharactersViewProps) {
  const t = UI_TRANSLATIONS[uiLanguage];
  const extra = EXTRA_LABELS[uiLanguage];
  const u = STUDIO_UPGRADE_LABELS[uiLanguage];
  const launch = LAUNCH_LABELS[uiLanguage];
  const [query, setQuery] = useState('');
  const [universe, setUniverse] = useState<'all' | CharacterUniverse>('all');
  const [category, setCategory] = useState<'all' | CharacterCategory>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | CharacterVisibility>('all');

  const customCharacters = useMemo(
    () => characters.filter((char) => Boolean(char.isCustom)),
    [characters]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return characters.filter((char) => {
      const charVis = char.visibility ?? 'public';
      if (universe !== 'all' && char.universe !== universe) return false;
      if (category !== 'all' && char.category !== category) return false;
      if (visibilityFilter !== 'all' && charVis !== visibilityFilter) return false;
      return matchesCharacterQuery(char, q, uiLanguage);
    });
  }, [characters, universe, category, visibilityFilter, query, uiLanguage]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 md:px-8 md:py-8 md:pb-28">
      {/* Animated Obsidian-Purple Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-purple-500/25 bg-[#100C1C] p-5 sm:p-7">
        <img
          src={heroCover}
          alt="NOVERA"
          className="animate-hero-cover pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07060B]/95 via-[#100921]/80 to-[#07060B]/60" />

        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{launch.freePlanTitle}</span>
            </div>
            <h1 className="mt-2 text-balance text-2xl font-semibold tracking-tight text-white md:text-3xl">
              {t.charactersHeading}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-purple-100/80">
              {t.charactersSubheading}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onShowWelcome ? (
              <button
                type="button"
                onClick={onShowWelcome}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-purple-400/30 bg-[#140E26]/85 px-4 text-xs font-medium text-purple-100 backdrop-blur-md transition-colors hover:border-purple-300/60 hover:text-white"
              >
                <Play className="h-3.5 w-3.5 text-purple-300" />
                <span>NOVERA</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(124,58,237,0.45)] transition-all hover:brightness-110 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>{t.createCharacterButton}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Dedicated Space for User-Created Characters */}
      <section className="mt-7">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-white">{launch.myCharactersSpace}</h2>
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1 text-xs font-medium text-purple-300 hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.createCharacterButton}</span>
          </button>
        </div>

        <div className="flex items-stretch gap-3.5 overflow-x-auto pb-2">
          {/* Interactive (+) Builder Card */}
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="flex min-h-[154px] w-44 shrink-0 flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-purple-400/45 bg-gradient-to-b from-purple-600/15 to-[#0D0918] p-4 text-center transition-all hover:border-purple-300 hover:bg-purple-600/25"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white shadow-[0_0_18px_rgba(124,58,237,0.5)]">
              <Plus className="h-5 w-5" />
            </span>
            <span className="text-xs font-semibold text-white">{t.createCharacterButton}</span>
          </button>

          {customCharacters.length === 0 ? (
            <div className="flex min-h-[154px] flex-1 items-center rounded-2xl border border-purple-500/15 bg-[#100C1C]/70 px-5 py-4 text-xs leading-relaxed text-[#B4AED0]">
              {launch.myCharactersEmpty}
            </div>
          ) : (
            customCharacters.map((char) => {
              const focusY = typeof char.imageFocus === 'number' ? char.imageFocus : 15;
              const isPrivate = (char.visibility ?? 'public') === 'private';
              return (
                <div
                  key={char.id}
                  onClick={() => onSelectCharacter(char.id)}
                  className="group relative flex min-h-[154px] w-56 shrink-0 cursor-pointer flex-col justify-end overflow-hidden rounded-2xl border border-purple-500/30 bg-[#110D1B] p-3.5 transition-all hover:border-purple-400/70"
                >
                  {char.avatarUrl ? (
                    <img
                      src={char.avatarUrl}
                      alt={char.name}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{ objectPosition: `50% ${focusY}%` }}
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07060B]/95 via-[#07060B]/45 to-transparent" />
                  <div className="absolute inset-x-2.5 top-2.5 z-20 flex items-center justify-between">
                    {isPrivate ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] text-amber-200">
                        <Lock className="h-2.5 w-2.5" />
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
                      aria-label={u.editCharacterButton}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/60 text-purple-100 hover:bg-purple-600"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="relative z-10">
                    <div className="text-[10px] text-purple-200/85">
                      {getUniverseLabel(char.universe, uiLanguage)}
                    </div>
                    <div className="truncate text-sm font-semibold text-white">{char.name}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Search + Multi-Genre, Archetype & Public/Private Filters */}
      <section className="mt-7 space-y-3 border-t border-purple-500/15 pt-6">
        <h2 className="text-base font-semibold text-white">{launch.allCharactersTitle}</h2>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300/70 start-3.5" />
            <input
              type="text"
              dir="auto"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={extra.searchCharactersPlaceholder}
              className="h-11 w-full rounded-xl border border-purple-500/25 bg-[#110D1B] ps-10 pe-9 text-sm text-white placeholder:text-[#7D749E] outline-none transition-colors focus:border-purple-400"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={u.clearSearchLabel}
                className="absolute top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9B93B8] hover:bg-purple-500/20 hover:text-white end-2.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-purple-500/15 bg-[#110D1B] p-1">
            {UNIVERSE_FILTERS.map((uOpt) => {
              const active = universe === uOpt;
              return (
                <button
                  key={uOpt}
                  type="button"
                  onClick={() => setUniverse(uOpt)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white'
                      : 'text-[#B4AED0] hover:text-white'
                  }`}
                >
                  {getUniverseLabel(uOpt, uiLanguage)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {ARCHETYPE_FILTERS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-purple-500/25 text-white ring-1 ring-purple-400/50'
                      : 'bg-purple-500/10 text-[#A79EC7] hover:bg-purple-500/20 hover:text-white'
                  }`}
                >
                  {getCategoryLabel(cat, uiLanguage)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-purple-500/15 bg-[#110D1B] p-0.5">
            {VISIBILITY_FILTERS.map((vis) => {
              const active = visibilityFilter === vis;
              return (
                <button
                  key={vis}
                  type="button"
                  onClick={() => setVisibilityFilter(vis)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-purple-600/35 text-white'
                      : 'text-[#A79EC7] hover:text-white'
                  }`}
                >
                  {vis === 'public' ? <Globe className="h-3 w-3" /> : null}
                  {vis === 'private' ? <Lock className="h-3 w-3" /> : null}
                  <span>{getVisibilityLabel(vis, uiLanguage)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vertical 3:4 Portrait Discovery Feed */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-purple-500/25 bg-[#110D1B] px-6 py-12 text-center text-sm text-[#B4AED0]">
          {extra.noCharactersMatch}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((char) => {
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

                {/* Top status / edit trigger */}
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

                {/* Card Copy */}
                <div className="relative z-10 flex flex-col p-4">
                  <div className="text-[11px] font-medium text-purple-200/85">
                    {getUniverseLabel(char.universe, uiLanguage)}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {getCategoryLabel(char.category, uiLanguage)}
                  </div>
                  <h3 className="mt-0.5 truncate text-lg font-semibold text-white">
                    {char.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-purple-100/80">
                    {char.scenario[uiLanguage]}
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
