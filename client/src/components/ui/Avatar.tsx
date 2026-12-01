import type { User } from '../../lib/types';
import { cx, initials } from '../../lib/utils';

type Props = {
  user?: Pick<User, 'avatarUrl' | 'fullName' | 'username'> | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  ring?: boolean;
};

const sizes = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-24 w-24 text-2xl',
  '2xl': 'h-32 w-32 text-3xl',
};

export function Avatar({ user, size = 'md', className, ring }: Props) {
  const name = user?.fullName || user?.username || '?';
  return (
    <div
      className={cx(
        'relative shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-brand-400 via-brand-600 to-coral-500 font-extrabold text-white',
        sizes[size],
        ring && 'ring-4 ring-white dark:ring-ink-900',
        className
      )}
      aria-label={`${name}'s profile picture`}
    >
      {user?.avatarUrl ? (
        <img src={user.avatarUrl} alt={name} className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center">{initials(name)}</span>
      )}
    </div>
  );
}
