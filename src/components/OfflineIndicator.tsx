import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { SupportedLanguage } from '../types/novera';

const OFFLINE_TEXT: Record<SupportedLanguage, string> = {
  ar: 'لا يوجد اتصال بالإنترنت — يتم عرض البيانات المحفوظة مؤقتاً.',
  en: 'Offline mode — showing cached conversations.',
  fr: 'Hors ligne — affichage des données en cache.',
  es: 'Sin conexión — usando datos guardados.',
  ko: '오프라인 모드 — 저장된 데이터를 사용 중입니다.',
  ja: 'オフライン — キャッシュされたデータを表示中。',
  zh: '当前离线 — 正在使用本地缓存数据。',
};

interface OfflineIndicatorProps {
  uiLanguage: SupportedLanguage;
}

export function OfflineIndicator({ uiLanguage }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-xl border border-amber-400/30 bg-[#181B22]/95 px-3 py-2 text-xs font-medium text-amber-200 shadow-2xl backdrop-blur-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-300" />
      <span>{OFFLINE_TEXT[uiLanguage]}</span>
    </div>
  );
}
