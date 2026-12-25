import { useState } from 'react';
import type { CharacterProfile } from '../types/novera';

interface CharacterAvatarProps {
  character: CharacterProfile;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CharacterAvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[11px] rounded-lg',
  sm: 'h-10 w-10 text-sm rounded-xl',
  md: 'h-12 w-12 text-base rounded-xl',
  lg: 'h-16 w-16 text-xl rounded-2xl',
  xl: 'h-24 w-24 text-3xl rounded-2xl',
};

export function CharacterAvatar({ character, size = 'md', className = '' }: CharacterAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const initial = character.name.trim().charAt(0).toUpperCase() || 'N';
  const showImage = Boolean(character.avatarUrl) && failedUrl !== character.avatarUrl;
  const focusY = typeof character.imageFocus === 'number' ? character.imageFocus : 15;

  if (showImage) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden bg-[#1D2028] ring-1 ring-white/10 ${SIZE_CLASSES[size]} ${className}`}
      >
        <img
          src={character.avatarUrl}
          alt={character.name}
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(character.avatarUrl ?? null)}
          className="h-full w-full object-cover"
          style={{ objectPosition: `50% ${focusY}%` }}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center overflow-hidden font-semibold select-none ring-1 ring-white/12 ${SIZE_CLASSES[size]} ${className}`}
      style={{
        background: `linear-gradient(145deg, ${character.accentColor}55 0%, ${character.accentColor}28 100%)`,
        color: '#F4F4F6',
      }}
      aria-label={character.name}
    >
      <svg
        viewBox="0 0 64 64"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        aria-hidden="true"
      >
        <circle cx="52" cy="12" r="22" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="12" cy="54" r="18" fill="none" stroke="currentColor" strokeWidth="0.75" />
      </svg>
      <span className="relative z-10 font-[Fraunces,Georgia,serif] tracking-tight leading-none">
        {initial}
      </span>
    </div>
  );
}
