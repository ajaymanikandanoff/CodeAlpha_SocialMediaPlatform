import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Hash, Search, UserRound, X } from 'lucide-react';
import { api } from '../lib/api';
import type { PostPage, User } from '../lib/types';
import { UserCard } from '../components/users/UserCard';
import { PostFeed } from '../components/post/PostFeed';
import { Skeleton } from '../components/ui/Skeleton';
import { cx } from '../lib/utils';

type Tab = 'people' | 'posts' | 'topics';

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const initialQuery = params.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [debounced, setDebounced] = useState(initialQuery);
  const [tab, setTab] = useState<Tab>('people');
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<PostPage | null>(null);
  const [topics, setTopics] = useState<{ tag: string; count: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => { setQuery(initialQuery); setDebounced(initialQuery); }, [initialQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 280);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!debounced) { setUsers([]); setPosts(null); return; }
    setLoading(true);
    Promise.all([
      api.get<{ users: User[] }>(`/users/search?q=${encodeURIComponent(debounced)}`),
      api.get<PostPage>(`/posts/search?q=${encodeURIComponent(debounced)}`),
      api.get<{ hashtags: { tag: string; count: number }[] }>('/posts/hashtags'),
    ])
      .then(([userData, postData, topicData]) => {
        setUsers(userData.users);
        setPosts(postData);
        setTopics(topicData.hashtags.filter((item) => item.tag.includes(debounced.replace(/^#/, '').toLowerCase())));
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [debounced]);

  const submit = (value: string) => {
    const next = value.trim();
    if (!next) return;
    setParams({ q: next });
    setDebounced(next);
    setFocused(false);
  };

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search size={19} className="absolute left-5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 150)}
          onKeyDown={(event) => { if (event.key === 'Enter') submit(query); }}
          placeholder="Search people, posts or #topics"
          aria-label="Search Verve"
          className="w-full rounded-3xl border border-ink-200 bg-white py-4 pl-13 pr-12 text-sm font-semibold outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          style={{ paddingLeft: '3.25rem' }}
        />
        {query && (
          <button onClick={() => { setQuery(''); setDebounced(''); setParams({}); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700" aria-label="Clear search">
            <X size={17} />
          </button>
        )}

        {focused && query.trim() && query.trim() !== debounced && (
          <button
            onMouseDown={() => submit(query)}
            className="absolute inset-x-0 top-[calc(100%+8px)] flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4 text-left text-sm font-semibold shadow-xl dark:border-white/10 dark:bg-ink-800"
          >
            <Search size={16} className="text-brand-500" /> Search for “{query}”
          </button>
        )}
      </div>

      <div className="flex gap-2" role="tablist">
        {(['people', 'posts', 'topics'] as Tab[]).map((item) => (
          <button
            key={item}
            role="tab"
            aria-selected={tab === item}
            onClick={() => setTab(item)}
            className={cx(
              'rounded-2xl px-4 py-2 text-xs font-bold capitalize transition',
              tab === item ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900' : 'border border-ink-200 text-ink-500 hover:text-brand-600 dark:border-white/10 dark:text-ink-300'
            )}
          >
            {item}
          </button>
        ))}
      </div>

      {!debounced ? (
        <div className="surface-card p-10 text-center">
          <UserRound className="mx-auto text-brand-400" size={30} />
          <p className="mt-4 font-bold text-ink-900 dark:text-white">Looking for someone?</p>
          <p className="mt-1 text-sm text-ink-400">Type a name, username, post or hashtag to get started.</p>
        </div>
      ) : loading ? (
        <div className="space-y-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-20 rounded-3xl" />)}</div>
      ) : tab === 'people' ? (
        users.length ? (
          <div className="space-y-3">
            {users.map((person) => <UserCard key={person.id} user={person} onUpdate={(updated) => setUsers((current) => current.map((item) => item.id === updated.id ? updated : item))} />)}
          </div>
        ) : <p className="surface-card p-8 text-center text-sm font-semibold text-ink-400">No people match “{debounced}”.</p>
      ) : tab === 'posts' ? (
        <PostFeed posts={posts?.posts || []} pagination={posts?.pagination} loading={false} emptyTitle="No matching posts" emptyDescription={`Nothing public mentions “${debounced}” yet.`} />
      ) : (
        topics.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {topics.map((topic) => (
              <button key={topic.tag} onClick={() => navigate(`/hashtag/${topic.tag}`)} className="surface-card flex items-center gap-3 p-4 text-left transition hover:border-brand-300">
                <Hash size={17} className="text-brand-500" />
                <span className="flex-1 text-sm font-extrabold text-ink-900 dark:text-white">#{topic.tag}</span>
                <span className="text-xs font-bold text-ink-400">{topic.count}</span>
              </button>
            ))}
          </div>
        ) : <p className="surface-card p-8 text-center text-sm font-semibold text-ink-400">No topics match “{debounced}”.</p>
      )}
    </div>
  );
}
