import { Clock, Heart, Home, Plus, PlusCircle, Search, Sparkles, User } from 'lucide-react';
import type { ActiveView, SupportedLanguage } from '../types/novera';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { LAUNCH_LABELS, LOUNGE_LABELS } from '../lib/extraLabels';
import type { FirebaseUser } from '../lib/firebase';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onOpenCreateCharacter: () => void;
  onShowWelcome?: () => void;
  uiLanguage: SupportedLanguage;
  user: FirebaseUser | null;
}

export function Header({
  activeView,
  onSelectView,
  onOpenCreateCharacter,
  onShowWelcome,
  uiLanguage,
  user,
}: HeaderProps) {
  const t = UI_TRANSLATIONS[uiLanguage];
  const launch = LAUNCH_LABELS[uiLanguage];
  const lounge = LOUNGE_LABELS[uiLanguage];

  const navItems: Array<{
    id: string;
    label: string;
    icon: typeof Home;
    view?: ActiveView;
    onClick: () => void;
  }> = [
    {
      id: 'home',
      label: lounge.navHome,
      icon: Home,
      view: 'home',
      onClick: () => onSelectView('home'),
    },
    {
      id: 'favorites',
      label: lounge.navFavorites,
      icon: Heart,
      view: 'favorites',
      onClick: () => onSelectView('favorites'),
    },
    {
      id: 'chats',
      label: lounge.navChats,
      icon: Clock,
      view: 'chats',
      onClick: () => onSelectView('chats'),
    },
    {
      id: 'create',
      label: lounge.navCreate,
      icon: PlusCircle,
      onClick: onOpenCreateCharacter,
    },
    {
      id: 'account',
      label: lounge.navProfile,
      icon: User,
      view: 'account',
      onClick: () => onSelectView('account'),
    },
  ];

  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || '';

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-purple-500/20 bg-[#090711]/92 px-3.5 backdrop-blur-xl md:px-6">
        {/* Decorated Top App Title */}
        <button
          type="button"
          onClick={() => (onShowWelcome ? onShowWelcome() : onSelectView('home'))}
          className="group flex items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] via-[#9333EA] to-[#C084FC] shadow-[0_0_18px_rgba(124,58,237,0.5)] ring-1 ring-purple-300/30 transition-transform group-hover:scale-105">
            <Sparkles className="h-4 w-4 text-white" />
          </span>
          <span className="min-w-0">
            <span className="block bg-gradient-to-r from-white via-[#EDE9FE] to-[#C084FC] bg-clip-text font-[Fraunces,Georgia,serif] text-xl font-semibold tracking-tight text-transparent">
              NOVERA
            </span>
            <span className="hidden truncate text-[10px] font-medium text-purple-300/75 sm:block">
              {launch.brandSubtitle}
            </span>
          </span>
        </button>

        {/* Top Right Actions: Search, (+) Create Character, Install PWA, Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectView('search')}
            aria-label={t.navSearch}
            title={t.navSearch}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
              activeView === 'search'
                ? 'border-purple-400/60 bg-purple-600/30 text-white'
                : 'border-purple-500/25 bg-[#130E22] text-purple-100 hover:border-purple-400/45 hover:bg-[#1B1330]'
            }`}
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCreateCharacter}
            title={t.createCharacterButton}
            aria-label={t.createCharacterButton}
            className="flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-3 text-xs font-semibold text-white shadow-[0_0_16px_rgba(124,58,237,0.45)] transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span className="hidden sm:inline whitespace-nowrap">{t.createCharacterButton}</span>
          </button>

          <PWAInstallButton uiLanguage={uiLanguage} />

          <button
            type="button"
            onClick={() => onSelectView('account')}
            aria-label={lounge.navProfile}
            className={`flex h-9 items-center gap-2 rounded-xl border px-2 text-xs font-medium transition-colors ${
              activeView === 'account'
                ? 'border-purple-400/60 bg-purple-500/20 text-white'
                : 'border-purple-500/25 bg-[#130E22] text-purple-100 hover:border-purple-400/45 hover:bg-[#1B1330]'
            }`}
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={firstName || lounge.navProfile}
                referrerPolicy="no-referrer"
                className="h-5 w-5 rounded-full object-cover ring-1 ring-purple-300/40"
              />
            ) : (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-500/25 text-purple-200">
                <User className="h-3.5 w-3.5" />
              </span>
            )}
            {firstName ? (
              <span className="hidden max-w-[82px] truncate md:inline">{firstName}</span>
            ) : null}
          </button>
        </div>
      </header>

      {/* 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-purple-500/20 bg-[#0A0714]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl shadow-[0_-12px_30px_rgba(0,0,0,0.65)]"
      >
        <div className="mx-auto grid h-[58px] max-w-2xl grid-cols-5 items-center px-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              Boolean(item.view) &&
              (activeView === item.view ||
                (item.view === 'chats' &&
                  (activeView === 'studio' || activeView === 'googleChat')) ||
                (item.view === 'home' && activeView === 'characters'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-all ${
                  isActive
                    ? 'text-white'
                    : 'text-[#9B93B8] hover:text-purple-100'
                }`}
              >
                {isActive ? (
                  <span className="absolute top-0 h-[2.5px] w-9 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#C084FC] shadow-[0_0_12px_rgba(168,85,247,0.8)]" />
                ) : null}
                <span
                  className={`flex h-7 w-9 items-center justify-center rounded-xl transition-colors ${
                    isActive ? 'bg-purple-500/22 text-[#E9D5FF]' : ''
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" />
                </span>
                <span className="max-w-full truncate text-[10.5px] font-medium tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

