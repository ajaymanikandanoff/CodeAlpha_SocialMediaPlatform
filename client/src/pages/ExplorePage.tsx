import { useCallback, useEffect, useState } from 'react';
import { Hash, Sparkles, TrendingUp, Users } from 'lucide-react';
import { api } from '../lib/api';
import type { Pagination, Post, PostPage, User } from '../lib/types';
import { PostFeed } from '../components/post/PostFeed';
import { UserCard } from '../components/users/UserCard';
import { cx } from '../lib/utils';

type Tab = 'for-you' | 'trending' | 'people' | 'topics';

export function ExplorePage() {
  const [tab, setTab] = useState<Tab>('for-you');
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [hashtags, setHashtags] = useState<{ tag: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 'people') {
        const data = await api.get<{ users: User[] }>('/users/suggestions');
        setUsers(data.users);
      } else if (tab === 'topics') {
        const data = await api.get<{ hashtags: { tag: string; count: number }[] }>('/posts/hashtags');
        setHashtags(data.hashtags);
      } else {
        const data = await api.get<PostPage>(tab === 'trending' ? '/posts/trending?limit=12' : '/posts/explore?limit=12');
        setPosts(data.posts);
        setPagination(data.pagination);
      }
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
    window.addEventListener('verve:post-change', load);
    return () => window.removeEventListener('verve:post-change', load);
  }, [load]);

  const tabs: { id: Tab; label: string; icon: typeof Sparkles }[] = [
    { id: 'for-you', label: 'For you', icon: Sparkles },
    { id: 'trending', label: 'Trending', icon: TrendingUp },
    { id: 'people', label: 'People', icon: Users },
    { id: 'topics', label: 'Topics', icon: Hash },
  ];

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-600 via-brand-500 to-coral-500 p-6 text-white shadow-glow">
        <div className="grid-pattern absolute inset-0 opacity-20" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">Explore Verve</p>
          <h2 className="mt-2 text-2xl font-extrabold">Find your next favorite thing.</h2>
          <p className="mt-1.5 text-sm text-white/75">Fresh ideas, rising voices and conversations worth joining.</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-none" role="tablist">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cx(
              'flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition',
              tab === id
                ? 'bg-ink-900 text-white shadow-soft dark:bg-white dark:text-ink-900'
                : 'border border-ink-200 bg-white text-ink-500 hover:text-brand-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-ink-300'
            )}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'people' ? (
        loading ? <div className="space-y-3">{[1, 2, 3].map((n) => <div key={n} className="skeleton h-20 rounded-3xl" />)}</div> : (
          <div className="space-y-3">{users.map((person) => <UserCard key={person.id} user={person} />)}</div>
        )
      ) : tab === 'topics' ? (
        loading ? <div className="space-y-3">{[1, 2, 3].map((n) => <div key={n} className="skeleton h-14 rounded-3xl" />)}</div> : (
          <div className="grid gap-3 sm:grid-cols-2">
            {hashtags.map((item, index) => (
              <a key={item.tag} href={`/hashtag/${item.tag}`} className="surface-card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:border-brand-300 dark:hover:border-brand-500/50">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"><Hash size={19} /></span>
                <div className="flex-1">
                  <p className="text-sm font-extrabold text-ink-900 dark:text-white">{item.tag}</p>
                  <p className="text-xs font-medium text-ink-400">{item.count} {item.count === 1 ? 'post' : 'posts'}</p>
                </div>
                <span className="text-xs font-bold text-ink-300">#{index + 1}</span>
              </a>
            ))}
          </div>
        )
      ) : (
        <PostFeed posts={posts} pagination={pagination} loading={loading} emptyTitle="No posts yet" emptyDescription="Be the first to share something with the community." />
      )}
    </div>
  );
}
