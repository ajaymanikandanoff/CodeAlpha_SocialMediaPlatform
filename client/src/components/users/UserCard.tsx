import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import type { User } from '../../lib/types';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { api, ApiError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { cx } from '../../lib/utils';

type Props = { user: User; compact?: boolean; onUpdate?: (user: User) => void };

export function UserCard({ user, compact, onUpdate }: Props) {
  const { user: me } = useAuth();
  const { success, error } = useToast();
  const [following, setFollowing] = useState(Boolean(user.isFollowing));
  const [busy, setBusy] = useState(false);
  const isSelf = me?.id === user.id;

  const toggle = async () => {
    if (isSelf) return;
    setBusy(true);
    try {
      const data = await api.post<{ isFollowing: boolean }>(`/users/${user.id}/follow`);
      setFollowing(data.isFollowing);
      const updated = {
        ...user,
        isFollowing: data.isFollowing,
        followersCount: user.followersCount + (data.isFollowing ? 1 : -1),
      };
      onUpdate?.(updated);
      success(data.isFollowing ? `Following @${user.username}` : `Unfollowed @${user.username}`);
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not update follow');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={cx('flex items-center gap-3', compact ? 'p-2' : 'surface-card p-4')}>
      <Link to={`/profile/${user.username}`}><Avatar user={user} size={compact ? 'md' : 'lg'} /></Link>
      <Link to={`/profile/${user.username}`} className="min-w-0 flex-1">
        <p className="flex items-center gap-1 truncate text-sm font-extrabold text-ink-900 hover:text-brand-600 dark:text-white">
          {user.fullName}
          {user.postsCount > 20 && <BadgeCheck size={14} className="shrink-0 text-brand-500" />}
        </p>
        <p className="truncate text-xs font-medium text-ink-400">@{user.username}</p>
        {!compact && user.bio && <p className="mt-1.5 line-clamp-1 text-xs text-ink-500 dark:text-ink-300">{user.bio}</p>}
        {!compact && (
          <p className="mt-1.5 text-[11px] font-bold text-ink-400">
            {user.followersCount.toLocaleString()} followers · {user.postsCount} posts
          </p>
        )}
      </Link>
      {!isSelf && (
        <Button size="sm" variant={following ? 'ghost' : 'soft'} onClick={toggle} loading={busy}>
          {following ? 'Following' : 'Follow'}
        </Button>
      )}
    </div>
  );
}
