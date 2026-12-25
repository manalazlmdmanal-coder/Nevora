import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, LogOut, User } from 'lucide-react';
import type { ActiveView, SupportedLanguage } from '../types/novera';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from '../lib/languageDetect';
import { UI_TRANSLATIONS } from '../i18n/translations';
import type { FirebaseUser } from '../lib/firebase';
import { PWAInstallButton } from './PWAInstallButton';

const AUTH_UI_LABELS: Record<
  SupportedLanguage,
  {
    signIn: string;
    signingIn: string;
    signOut: string;
    signedInLabel: string;
    cloudHint: string;
  }
> = {
  ar: {
    signIn: 'دخول غوغل',
    signingIn: 'جاري الدخول…',
    signOut: 'تسجيل الخروج',
    signedInLabel: 'حساب غوغل متصل',
    cloudHint: 'شخصياتك وذاكرتك محفوظة على حسابك.',
  },
  en: {
    signIn: 'Google Sign in',
    signingIn: 'Signing in…',
    signOut: 'Sign out',
    signedInLabel: 'Google connected',
    cloudHint: 'Characters & memory sync to your account.',
  },
  fr: {
    signIn: 'Connexion Google',
    signingIn: 'Connexion…',
    signOut: 'Déconnexion',
    signedInLabel: 'Google connecté',
    cloudHint: 'Personnages et mémoire synchronisés.',
  },
  es: {
    signIn: 'Entrar con Google',
    signingIn: 'Entrando…',
    signOut: 'Cerrar sesión',
    signedInLabel: 'Google conectado',
    cloudHint: 'Personajes y memoria sincronizados.',
  },
  ko: {
    signIn: 'Google 로그인',
    signingIn: '로그인 중…',
    signOut: '로그아웃',
    signedInLabel: 'Google 연결됨',
    cloudHint: '캐릭터와 기억이 계정에 저장됩니다.',
  },
  ja: {
    signIn: 'Googleログイン',
    signingIn: 'ログイン中…',
    signOut: 'ログアウト',
    signedInLabel: 'Google接続中',
    cloudHint: 'キャラと記憶をアカウントに保存。',
  },
  zh: {
    signIn: 'Google 登录',
    signingIn: '登录中…',
    signOut: '退出登录',
    signedInLabel: '已连接 Google',
    cloudHint: '角色与长期记忆已同步至账号。',
  },
};

interface HeaderProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  uiLanguage: SupportedLanguage;
  onChangeUiLanguage: (lang: SupportedLanguage) => void;
  user: FirebaseUser | null;
  authLoading?: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  activeView,
  onSelectView,
  uiLanguage,
  onChangeUiLanguage,
  user,
  authLoading = false,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const t = UI_TRANSLATIONS[uiLanguage];
  const authText = AUTH_UI_LABELS[uiLanguage];
  const currentMeta = getLanguageMeta(uiLanguage);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    }
    if (menuOpen || accountOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen, accountOpen]);

  const navItems: Array<{ id: ActiveView; label: string }> = [
    { id: 'studio', label: t.navStudio },
    { id: 'characters', label: t.navCharacters },
    { id: 'languages', label: t.navLanguages },
  ];

  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Account';

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#101217]/95 px-4 backdrop-blur-md md:gap-8 md:px-6">
      {/* Zone 1: Single wordmark */}
      <button
        type="button"
        onClick={() => onSelectView('studio')}
        className="font-[Fraunces,Georgia,serif] text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        NOVERA
      </button>

      {/* Zone 2: Concise single-line navigation links */}
      <nav className="flex items-center gap-4 md:gap-7" aria-label="Main navigation">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                isActive ? 'text-white' : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {item.label}
              {isActive ? (
                <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-white" />
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Install PWA + Language selector + Google account control */}
      <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
        <PWAInstallButton uiLanguage={uiLanguage} />
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setAccountOpen(false);
            }}
            aria-expanded={menuOpen}
            aria-haspopup="listbox"
            className="flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 text-xs font-medium text-[#F4F4F6] transition-colors hover:bg-white/[0.1] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:px-3"
          >
            <Globe className="h-3.5 w-3.5 text-[#A1A1AA]" />
            <span className="hidden sm:inline">{currentMeta.nativeName}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#A1A1AA]" />
          </button>

          {menuOpen ? (
            <div
              role="listbox"
              aria-label={t.uiLanguageLabel}
              className={`absolute top-11 z-40 w-60 rounded-xl border border-white/10 bg-[#181B22] p-1.5 shadow-2xl ${
                currentMeta.dir === 'rtl' ? 'left-0' : 'right-0'
              }`}
            >
              <div className="px-2.5 py-1.5 text-[11px] font-medium text-[#9CA3AF]">
                {t.uiLanguageLabel}
              </div>
              <div className="space-y-0.5">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const selected = lang.code === uiLanguage;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        onChangeUiLanguage(lang.code);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                        selected
                          ? 'bg-white/12 font-medium text-white'
                          : 'text-[#D4D4D8] hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.nativeName}</span>
                        <span className="text-[11px] text-[#71717A] tabular-nums">
                          {lang.dir.toUpperCase()}
                        </span>
                      </span>
                      {selected ? <Check className="h-3.5 w-3.5 text-white" /> : null}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1 border-t border-white/[0.08] px-2.5 pb-1 pt-2 text-[11px] leading-relaxed text-[#9CA3AF]">
                {t.uiLanguageHint}
              </p>
            </div>
          ) : null}
        </div>

        {/* Google Sign-In / Account Menu */}
        <div className="relative shrink-0" ref={accountRef}>
          {user ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setAccountOpen((prev) => !prev);
                  setMenuOpen(false);
                }}
                aria-expanded={accountOpen}
                className="flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.1] whitespace-nowrap shrink-0 md:px-2.5"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={firstName}
                    referrerPolicy="no-referrer"
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-[10px] font-semibold text-white">
                    {firstName.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="hidden max-w-[90px] truncate md:inline">{firstName}</span>
              </button>

              {accountOpen ? (
                <div
                  className={`absolute top-11 z-40 w-64 rounded-xl border border-white/10 bg-[#181B22] p-3 shadow-2xl ${
                    currentMeta.dir === 'rtl' ? 'left-0' : 'right-0'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={firstName}
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 rounded-full object-cover ring-1 ring-white/10"
                      />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
                        {firstName.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-white">
                        {user.displayName || firstName}
                      </div>
                      <div className="truncate text-[11px] text-[#9CA3AF]">
                        {user.email}
                      </div>
                    </div>
                  </div>
                  <p className="mt-2.5 border-t border-white/[0.08] pt-2 text-[11px] text-[#A1A1AA]">
                    {authText.signedInLabel} · {authText.cloudHint}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onSignOut();
                    }}
                    className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-[#E4E4E7] transition-colors hover:bg-white/[0.1] hover:text-white"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{authText.signOut}</span>
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-[#0C0D10] transition-opacity hover:opacity-90 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <User className="h-3.5 w-3.5" />
              <span>{authLoading ? authText.signingIn : authText.signIn}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
