import { useEffect, useState } from 'react';
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { SupportedLanguage } from '../types/novera';

interface InstallCopy {
  buttonLabel: string;
  buttonAria: string;
  modalTitle: string;
  modalSubtitle: string;
  iosTitle: string;
  iosStep1: string;
  iosStep2: string;
  androidTitle: string;
  androidStep1: string;
  androidStep2: string;
  installNow: string;
  close: string;
}

const INSTALL_COPY: Record<SupportedLanguage, InstallCopy> = {
  ar: {
    buttonLabel: 'تثبيت',
    buttonAria: 'تثبيت التطبيق على الهاتف',
    modalTitle: 'ثبّت NOVERA على هاتفك',
    modalSubtitle: 'افتح التطبيق مباشرة من الشاشة الرئيسية بملء الشاشة مثل أي تطبيق أصلي.',
    iosTitle: 'آيفون / آيباد (Safari)',
    iosStep1: 'اضغط على زر المشاركة في أسفل المتصفح.',
    iosStep2: 'اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة».',
    androidTitle: 'أندرويد (Chrome)',
    androidStep1: 'اضغط على قائمة النقاط الثلاث (⋮) أعلى المتصفح.',
    androidStep2: 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
    installNow: 'تثبيت الآن',
    close: 'حسناً',
  },
  en: {
    buttonLabel: 'Install',
    buttonAria: 'Install app on phone',
    modalTitle: 'Install NOVERA on your phone',
    modalSubtitle: 'Launch full-screen directly from your home screen like a native app.',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: 'Tap the Share button in the Safari toolbar.',
    iosStep2: 'Scroll down and tap "Add to Home Screen".',
    androidTitle: 'Android (Chrome)',
    androidStep1: 'Tap the three-dot menu (⋮) in the browser.',
    androidStep2: 'Tap "Install app" or "Add to Home screen".',
    installNow: 'Install now',
    close: 'Got it',
  },
  fr: {
    buttonLabel: 'Installer',
    buttonAria: 'Installer l’application',
    modalTitle: 'Installer NOVERA sur mobile',
    modalSubtitle: 'Ouvrez l’application en plein écran depuis votre écran d’accueil.',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: 'Touchez le bouton Partager dans la barre Safari.',
    iosStep2: 'Choisissez « Sur l’écran d’accueil ».',
    androidTitle: 'Android (Chrome)',
    androidStep1: 'Touchez le menu (⋮) en haut du navigateur.',
    androidStep2: 'Choisissez « Installer l’application ».',
    installNow: 'Installer',
    close: 'Fermer',
  },
  es: {
    buttonLabel: 'Instalar',
    buttonAria: 'Instalar aplicación',
    modalTitle: 'Instala NOVERA en tu teléfono',
    modalSubtitle: 'Ábrela a pantalla completa desde tu pantalla de inicio.',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: 'Toca el botón Compartir en Safari.',
    iosStep2: 'Toca «Añadir a pantalla de inicio».',
    androidTitle: 'Android (Chrome)',
    androidStep1: 'Toca el menú de tres puntos (⋮) en el navegador.',
    androidStep2: 'Toca «Instalar aplicación».',
    installNow: 'Instalar ahora',
    close: 'Entendido',
  },
  ko: {
    buttonLabel: '설치',
    buttonAria: '휴대폰에 앱 설치',
    modalTitle: '휴대폰에 NOVERA 설치',
    modalSubtitle: '홈 화면에서 전체 화면 앱처럼 바로 실행하세요.',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: 'Safari 하단의 공유 버튼을 누르세요.',
    iosStep2: '「홈 화면에 추가」를 선택하세요.',
    androidTitle: 'Android (Chrome)',
    androidStep1: '브라우저 상단 메뉴(⋮)를 누르세요.',
    androidStep2: '「앱 설치」 또는 「홈 화면에 추가」를 선택하세요.',
    installNow: '지금 설치',
    close: '닫기',
  },
  ja: {
    buttonLabel: '追加',
    buttonAria: 'スマホにアプリをインストール',
    modalTitle: 'スマホにNOVERAをインストール',
    modalSubtitle: 'ホーム画面からアプリのように全画面で起動できます。',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: 'Safari下部の共有ボタンをタップします。',
    iosStep2: '「ホーム画面に追加」を選択します。',
    androidTitle: 'Android (Chrome)',
    androidStep1: 'ブラウザ右上のメニュー(⋮)をタップします。',
    androidStep2: '「アプリをインストール」を選択します。',
    installNow: '今すぐインストール',
    close: '閉じる',
  },
  zh: {
    buttonLabel: '安装',
    buttonAria: '安装应用到手机',
    modalTitle: '将 NOVERA 安装到手机',
    modalSubtitle: '从主屏幕直接打开，享受全屏原生体验。',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '点击 Safari 底部的「分享」按钮。',
    iosStep2: '向下滑动并选择「添加到主屏幕」。',
    androidTitle: 'Android (Chrome)',
    androidStep1: '点击浏览器右上角菜单 (⋮)。',
    androidStep2: '选择「安装应用」或「添加到主屏幕」。',
    installNow: '立即安装',
    close: '知道了',
  },
};

interface PWAInstallButtonProps {
  uiLanguage: SupportedLanguage;
}

export function PWAInstallButton({ uiLanguage }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const copy = INSTALL_COPY[uiLanguage];

  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setShowGuide(false);
    }
    if (showGuide) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  async function handleClick() {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={copy.buttonAria}
        title={copy.buttonAria}
        className="flex h-9 w-9 items-center justify-center gap-1.5 rounded-xl border border-purple-500/25 bg-[#130E22] text-xs font-medium text-purple-100 transition-colors hover:border-purple-400/45 hover:bg-[#1B1330] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:w-auto sm:px-2.5"
      >
        <Download className="h-3.5 w-3.5 text-purple-300" />
        <span className="hidden sm:inline">{copy.buttonLabel}</span>
      </button>

      {showGuide ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={copy.modalTitle}
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-purple-500/25 bg-[#110D1B] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="NOVERA"
                  className="h-11 w-11 rounded-xl border border-purple-400/25"
                />
                <div>
                  <h3 className="text-sm font-semibold text-white">{copy.modalTitle}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#B4AED0]">
                    {copy.modalSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={copy.close}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#9B93B8] hover:bg-purple-500/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {/* Prioritize the user's detected platform first */}
              {isIOS ? (
                <>
                  <PlatformCard
                    title={copy.iosTitle}
                    step1Icon={<Share className="h-3.5 w-3.5 text-purple-200" />}
                    step1={copy.iosStep1}
                    step2Icon={<PlusSquare className="h-3.5 w-3.5 text-purple-200" />}
                    step2={copy.iosStep2}
                    highlight
                  />
                  <PlatformCard
                    title={copy.androidTitle}
                    step1Icon={<MoreVertical className="h-3.5 w-3.5 text-[#A1A1AA]" />}
                    step1={copy.androidStep1}
                    step2Icon={<Smartphone className="h-3.5 w-3.5 text-[#A1A1AA]" />}
                    step2={copy.androidStep2}
                  />
                </>
              ) : (
                <>
                  <PlatformCard
                    title={copy.androidTitle}
                    step1Icon={<MoreVertical className="h-3.5 w-3.5 text-purple-200" />}
                    step1={copy.androidStep1}
                    step2Icon={<Smartphone className="h-3.5 w-3.5 text-purple-200" />}
                    step2={copy.androidStep2}
                    highlight
                  />
                  <PlatformCard
                    title={copy.iosTitle}
                    step1Icon={<Share className="h-3.5 w-3.5 text-[#A1A1AA]" />}
                    step1={copy.iosStep1}
                    step2Icon={<PlusSquare className="h-3.5 w-3.5 text-[#A1A1AA]" />}
                    step2={copy.iosStep2}
                  />
                </>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              {isInstallable ? (
                <button
                  type="button"
                  onClick={async () => {
                    await install();
                    setShowGuide(false);
                  }}
                  className="flex-1 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] py-2.5 text-xs font-semibold text-white shadow-[0_0_16px_rgba(124,58,237,0.4)] transition-all hover:brightness-110"
                >
                  {copy.installNow}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex-1 rounded-xl border border-purple-500/25 bg-purple-500/10 py-2.5 text-xs font-medium text-white transition-colors hover:bg-purple-500/20"
              >
                {copy.close}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function PlatformCard({
  title,
  step1Icon,
  step1,
  step2Icon,
  step2,
  highlight = false,
}: {
  title: string;
  step1Icon: React.ReactNode;
  step1: string;
  step2Icon: React.ReactNode;
  step2: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3 ${
        highlight
          ? 'border-purple-400/35 bg-purple-500/10'
          : 'border-purple-500/15 bg-white/[0.02]'
      }`}
    >
      <div className="text-xs font-semibold text-white">{title}</div>
      <ol className="mt-2 space-y-1.5 text-xs text-[#D4D4D8]">
        <li className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0">{step1Icon}</span>
          <span>{step1}</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0">{step2Icon}</span>
          <span>{step2}</span>
        </li>
      </ol>
    </div>
  );
}
