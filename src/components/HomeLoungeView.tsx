import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Star,
  User,
  X,
} from 'lucide-react';
import type {
  CharacterProfile,
  CharacterUniverse,
  ConversationRecord,
  SupportedLanguage,
} from '../types/novera';
import type { FirebaseUser } from '../lib/firebase';
import { getLanguageMeta } from '../lib/languageDetect';
import {
  getCategoryLabel,
  getUniverseLabel,
  LAUNCH_LABELS,
  LOUNGE_LABELS,
} from '../lib/extraLabels';
import { CharacterAvatar } from './CharacterAvatar';

export const PARLOR_BACKDROP_URL =
  '/assets/aistudio/file_00000000bf749210aa0e6f185e8e6657_f709d853.png';

interface HomeLoungeViewProps {
  mode: 'home' | 'favorites';
  characters: CharacterProfile[];
  conversations: Record<string, ConversationRecord>;
  favoriteIds: string[];
  uiLanguage: SupportedLanguage;
  user: FirebaseUser | null;
  onSelectCharacter: (characterId: string) => void;
  onToggleFavorite: (characterId: string) => void;
  onOpenCreateCharacter: () => void;
  onOpenSearch: () => void;
  onOpenChats: () => void;
  onOpenAccount: () => void;
  onBrowseAllCharacters: () => void;
}

const LOUNGE_WORLDS: Array<'all' | CharacterUniverse> = [
  'all',
  'anime',
  'philosopher',
  'cartoon',
  'manhwa',
  'fantasy',
  'scifi',
  'mystery',
];

export function HomeLoungeView({
  mode,
  characters,
  conversations,
  favoriteIds,
  uiLanguage,
  user,
  onSelectCharacter,
  onToggleFavorite,
  onOpenCreateCharacter,
  onOpenSearch,
  onOpenChats,
  onOpenAccount,
  onBrowseAllCharacters,
}: HomeLoungeViewProps) {
  const lounge = LOUNGE_LABELS[uiLanguage];
  const launch = LAUNCH_LABELS[uiLanguage];
  const isRtl = getLanguageMeta(uiLanguage).dir === 'rtl';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight;

  const [query, setQuery] = useState('');
  const [selectedUniverse, setSelectedUniverse] = useState<'all' | CharacterUniverse>('all');

  const displayName =
    user?.displayName?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    lounge.guestName;

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const displayedCharacters = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base =
      mode === 'favorites'
        ? characters.filter((c) => favoriteSet.has(c.id))
        : characters;

    return base.filter((char) => {
      if (selectedUniverse !== 'all' && char.universe !== selectedUniverse) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        char.name,
        ...Object.values(char.origin),
        ...Object.values(char.role),
        ...Object.values(char.scenario),
        ...Object.values(char.personality),
        ...(char.backstory ? Object.values(char.backstory) : []),
        getUniverseLabel(char.universe, uiLanguage),
        getUniverseLabel(char.universe, 'en'),
        getUniverseLabel(char.universe, 'ar'),
        getCategoryLabel(char.category, uiLanguage),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [mode, characters, favoriteSet, selectedUniverse, query, uiLanguage]);

  return (
    <main className="relative min-h-[calc(100dvh-114px)] w-full overflow-x-clip bg-[#07060B] pb-24">
      {/* Ambient Nocturnal Library Parlor Backdrop — masked top & bottom to preserve clean room center */}
      <div className="pointer-events-none fixed inset-x-0 top-14 bottom-14 z-0 overflow-hidden">
        <img
          src={PARLOR_BACKDROP_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full scale-105 object-cover object-[50%_46%] opacity-50"
        />
        <div className="absolute inset-x-0 top-0 h-[26%] bg-gradient-to-b from-[#07060B] via-[#07060B]/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-[#07060B] via-[#07060B]/92 to-transparent" />
        <div className="absolute inset-0 bg-[#0A0614]/45" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col px-4 pt-5 md:px-8 md:pt-8">
        {/* Parlor Top Bar: Greeting Capsule & Quick Room Actions */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onOpenAccount}
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-purple-400/25 bg-[#120D22]/80 ps-1.5 pe-3.5 py-1 text-xs font-medium text-purple-100 backdrop-blur-xl transition-all hover:border-purple-300/55 hover:bg-[#1B1333]"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-full object-cover ring-1 ring-purple-300/45"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED]/45 to-[#9333EA]/35 text-purple-100 ring-1 ring-purple-300/35">
                <User className="h-4 w-4" />
              </span>
            )}
            <span className="truncate font-semibold text-white">
              {lounge.greetingPrefix} {displayName}
            </span>
            <ChevronIcon className="h-3.5 w-3.5 text-purple-300/80" />
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={lounge.searchCharacterInput}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-purple-400/25 bg-[#120D22]/80 text-purple-100 backdrop-blur-xl transition-colors hover:border-purple-300/55 hover:bg-purple-600/30 hover:text-white"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenChats}
              aria-label={lounge.navChats}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-purple-400/25 bg-[#120D22]/80 text-purple-100 backdrop-blur-xl transition-colors hover:border-purple-300/55 hover:bg-purple-600/30 hover:text-white"
            >
              <MessageCircle className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenCreateCharacter}
              aria-label={lounge.navCreate}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white shadow-[0_0_20px_rgba(124,58,237,0.5)] transition-transform hover:scale-105 active:scale-95"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Center Parlor Breathing Space on Home + Prompt & Quick Search */}
        <section
          className={
            mode === 'home'
              ? 'mt-16 flex flex-col gap-4 sm:mt-20 md:mt-24'
              : 'mt-6 flex flex-col gap-4'
          }
        >
          {mode === 'favorites' ? (
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-300">
                <Heart className="h-3.5 w-3.5 fill-purple-400/40" />
                <span>{lounge.navFavorites}</span>
              </div>
              <h1 className="mt-1 text-balance text-2xl font-bold tracking-tight text-white md:text-3xl">
                {lounge.favoritesTitle}
              </h1>
              <p className="mt-1 text-sm text-purple-100/80">{lounge.favoritesSubtitle}</p>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-300" />
              <h1 className="text-balance text-xl font-bold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-2xl">
                {lounge.whatToDoToday}
              </h1>
            </div>
          )}

          {/* Parlor Glass Search Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (displayedCharacters.length > 0 && query.trim()) {
                onSelectCharacter(displayedCharacters[0].id);
              } else {
                onOpenSearch();
              }
            }}
            className="flex h-13 max-w-2xl items-center gap-2 rounded-full border border-purple-400/30 bg-[#120D22]/82 px-3 shadow-[0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-colors focus-within:border-purple-300/70"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-600/25 text-purple-200">
              <MessageCircle className="h-4 w-4" />
            </span>
            <input
              type="text"
              dir="auto"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lounge.searchCharacterInput}
              className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-purple-200/55 outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="flex h-8 w-8 items-center justify-center rounded-full text-purple-200/75 hover:bg-purple-500/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
            <button
              type="submit"
              aria-label={lounge.searchCharacterInput}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-600/35 text-purple-100 transition-colors hover:bg-purple-600 hover:text-white"
            >
              <ArrowIcon className="h-4 w-4" />
            </button>
          </form>

          {/* World Filter Tabs (Anime, Philosophers, Cartoon, Manhwa, Fantasy...) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {LOUNGE_WORLDS.map((world) => {
              const active = selectedUniverse === world;
              return (
                <button
                  key={world}
                  type="button"
                  onClick={() => setSelectedUniverse(world)}
                  className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-purple-300/60 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white shadow-[0_0_16px_rgba(124,58,237,0.45)]'
                      : 'border-purple-400/20 bg-[#120D22]/78 text-purple-100/80 hover:border-purple-300/45 hover:text-white'
                  }`}
                >
                  {getUniverseLabel(world, uiLanguage)}
                </button>
              );
            })}
          </div>
        </section>

        {/* Suggestions / Favorites Character Cards */}
        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5 text-purple-300" />
              <span>
                {mode === 'favorites' ? lounge.favoritesTitle : lounge.suggestionsForYou}
              </span>
            </div>

            <button
              type="button"
              onClick={onBrowseAllCharacters}
              className="text-xs font-medium text-purple-300 transition-colors hover:text-white"
            >
              {lounge.seeAllCharacters}
            </button>
          </div>

          {displayedCharacters.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-purple-500/30 bg-[#100C1C]/85 px-6 py-12 text-center backdrop-blur-md">
              <p className="mx-auto max-w-md text-sm leading-relaxed text-purple-100/80">
                {mode === 'favorites' ? lounge.favoritesEmpty : launch.myCharactersEmpty}
              </p>
              <button
                type="button"
                onClick={onBrowseAllCharacters}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:brightness-110"
              >
                {lounge.browseCharactersBtn}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 md:gap-4">
              {displayedCharacters.map((char) => {
                const isFav = favoriteSet.has(char.id);
                const focusY = typeof char.imageFocus === 'number' ? char.imageFocus : 15;
                const msgCount = conversations[char.id]?.messages.length ?? 0;

                return (
                  <article
                    key={char.id}
                    onClick={() => onSelectCharacter(char.id)}
                    className="group relative flex aspect-[3/4] cursor-pointer flex-col justify-end overflow-hidden rounded-2xl border border-purple-400/25 bg-[#120D22]/90 shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-all hover:border-purple-300/65 hover:shadow-[0_16px_38px_rgba(124,58,237,0.28)]"
                  >
                    {char.avatarUrl ? (
                      <img
                        src={char.avatarUrl}
                        alt={char.name}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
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

                    <div className="absolute inset-0 bg-gradient-to-t from-[#07060B] via-[#0A0614]/45 to-transparent" />

                    {/* Top Favorite Star Toggle */}
                    <div className="absolute inset-x-2.5 top-2.5 z-20 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(char.id);
                        }}
                        aria-label={isFav ? lounge.navFavorites : lounge.suggestionsForYou}
                        className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all ${
                          isFav
                            ? 'bg-purple-600/80 text-amber-200 ring-1 ring-purple-300/60'
                            : 'bg-black/45 text-purple-100/80 hover:bg-purple-600/60 hover:text-white'
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${isFav ? 'fill-amber-300 text-amber-200' : ''}`}
                        />
                      </button>
                    </div>

                    {/* Clean Character Info Footer */}
                    <div className="relative z-10 p-3 sm:p-3.5">
                      <h2 className="truncate text-sm font-bold text-white sm:text-base">
                        {char.name}
                      </h2>
                      <div className="mt-0.5 truncate text-[11px] font-medium text-purple-200/85">
                        {getUniverseLabel(char.universe, uiLanguage)}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {getCategoryLabel(char.category, uiLanguage)}
                      </div>
                      <p className="mt-1 line-clamp-1 text-[11px] text-purple-100/75">
                        {char.role[uiLanguage]}
                      </p>
                      {msgCount > 1 ? (
                        <div className="mt-1.5 text-[10px] font-medium text-purple-300/85 tabular-nums">
                          {msgCount} {launch.lastActiveLabel}
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
