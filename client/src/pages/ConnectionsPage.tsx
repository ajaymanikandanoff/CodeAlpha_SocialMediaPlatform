import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, UserRound } from 'lucide-react';
import { api } from '../lib/api';
import type { User } from '../lib/types';
import { UserCard } from '../components/users/UserCard';
import { Skeleton } from '../components/ui/Skeleton';

type Props = { mode: 'followers' | 'following' };

export function ConnectionsPage({ mode }: Props) {
  const { username = '' } = useParams();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get<{ users: User[] }>(`/users/${encodeURIComponent(username)}/${mode}?limit=50`)
      .then((data) => setUsers(data.users))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, [username, mode]);

  const label = mode === 'followers' ? 'Followers' : 'Following';

  return (
    <div className="space-y-5">
      <Link to={`/profile/${username}`} className="inline-flex items-center gap-2 text-sm font-bold text-ink-500 hover:text-brand-600">
        <ArrowLeft size={17} /> Back to @{username}
      </Link>
      <div className="surface-card flex items-center gap-4 p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/10"><UserRound size={22} /></div>
        <div>
          <h2 className="text-xl font-extrabold text-ink-900 dark:text-white">{label}</h2>
          <p className="text-xs font-medium text-ink-400">@{username} · {users.length} {mode}</p>
        </div>
      </div>
      {loading ? (
        <div className="space-y-3">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-20 rounded-3xl" />)}</div>
      ) : users.length ? (
        <div className="space-y-3">
          {users.map((person) => (
            <UserCard
              key={person.id}
              user={person}
              onUpdate={(updated) => setUsers((current) => current.map((item) => item.id === updated.id ? updated : item))}
            />
          ))}
        </div>
      ) : (
        <div className="surface-card p-10 text-center">
          <p className="font-bold text-ink-900 dark:text-white">No {mode} yet</p>
          <p className="mt-1 text-sm text-ink-400">When people connect, they'll appear here.</p>
        </div>
      )}
    </div>
  );
}
