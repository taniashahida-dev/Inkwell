import React from 'react';
import { getAvatarColor, getInitials } from '../utils/format';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Avatar: React.FC<AvatarProps> = ({ name, size = 'sm' }) => {
  const bg = getAvatarColor(name);
  const initials = getInitials(name);
  const sizeClass =
    size === 'lg'
      ? 'h-10 w-10 text-sm'
      : size === 'md'
        ? 'h-8 w-8 text-xs'
        : 'h-7 w-7 text-[11px]';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white select-none ${sizeClass}`}
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
};
