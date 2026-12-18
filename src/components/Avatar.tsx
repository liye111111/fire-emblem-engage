import { useState } from 'react';

const FACTION_GRADIENT: Record<string, string> = {
  里特司: 'from-blue-600 to-rose-600',
  费列聂: 'from-emerald-500 to-teal-600',
  布罗帝亚: 'from-red-600 to-amber-600',
  伊尔席翁: 'from-indigo-600 to-purple-600',
  索尔姆: 'from-amber-500 to-orange-600',
  格拉多伦: 'from-fuchsia-700 to-slate-800',
  邪龙之章: 'from-violet-600 to-rose-700',
};

interface AvatarProps {
  src?: string;
  name: string;
  faction?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  rounded?: 'full' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-20 w-20 text-xl',
};

export function Avatar({
  src,
  name,
  faction,
  size = 'md',
  rounded = 'xl',
  className = '',
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const grad = (faction && FACTION_GRADIENT[faction]) || 'from-blue-600 to-rose-600';
  const radius = rounded === 'full' ? 'rounded-full' : 'rounded-xl';

  if (!src || failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center bg-gradient-to-br ${grad} font-bold text-white shadow-inner ${SIZE_CLASSES[size]} ${radius} ${className}`}
        aria-label={name}
      >
        {name.slice(0, 1)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`shrink-0 border border-slate-200/80 bg-slate-100 object-cover dark:border-slate-700/80 dark:bg-slate-900 ${SIZE_CLASSES[size]} ${radius} ${className}`}
    />
  );
}
