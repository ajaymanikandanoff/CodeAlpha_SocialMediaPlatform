import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Hash, Search, Sparkles } from 'lucide-react';
import { api } from '../../lib/api';
import type { User } from '../../lib/types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Skeleton, UserSkeleton } from '../ui/Skeleton';

export function RightPanel() {
  const { user, setUser } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [suggestions, setSuggestions] = useState<User[]>([]);
  const [hashtags, setHashtags] = useState<{ tag: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    Promise.all([
      api.get<{ users: User[] }>('/users/suggestions'),
      api.get<{ hashtags: { tag: string; count: number }[] }>('/posts/hashtags'),
    ])
      .then(([suggestionData, hashtagData]) => {
        setSuggestions(suggestionData.users);
        setHashtags(hashtagData.hashtags);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const toggleFollow = async (target: User) => {
    try {
      const data = await api.post<{ isFollowing: boolean }>(`/users/${target.id}/follow`);
      setSuggestions((current) => current.map((item) =>
        item.id === target.id
          ? { ...item, isFollowing: data.isFollowing, followersCount: item.followersCount + (data.isFollowing ? 1 : -1) }
          : item
      ));
      if (target.id === user?.id) setUser({ ...user, ...data });
      success(data.isFollowing ? `Following @${target.username}` : `Unfollowed @${target.username}`);
    } catch (err) {
      error(err instanceof Error ? err.message : 'Could not update follow');
    }
  };

  return (
    <aside className="hidden w-[320px] shrink-0 space-y-5 py-6 pl-6 xl:block">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
        }}
        className="relative"
      >
        <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search people or #topics"
          aria-label="Search people or hashtags"
          className="input-field !rounded-2xl !py-3 !pl-11 !text-xs"
        />
      </form>

      <section className="surface-card overflow-hidden p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="section-title">Who to follow</h2>
          <Sparkles size={15} className="text-brand-500" />
        </div>
        {loading ? (
          <div className="space-y-2">{[1, 2, 3].map((n) => <UserSkeleton key={n} />)}</div>
        ) : suggestions.length === 0 ? (
          <p className="py-4 text-center text-xs font-medium text-ink-400">You follow everyone interesting. Nicely done.</p>
        ) : (
          <div className="-mx-2 space-y-1">
            {suggestions.slice(0, 4).map((person) => (
              <div key={person.id} className="flex items-center gap-3 rounded-2xl px-2 py-2 transition hover:bg-ink-50 dark:hover:bg-white/5">
                <Link to={`/profile/${person.username}`}><Avatar user={person} size="sm" /></Link>
                <Link to={`/profile/${person.username}`} className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold text-ink-900 dark:text-white">{person.fullName}</p>
                  <p className="truncate text-[11px] font-medium text-ink-400">@{person.username}</p>
                </Link>
                <Button size="sm" variant={person.isFollowing ? 'ghost' : 'soft'} onClick={() => toggleFollow(person)}>
                  {person.isFollowing ? 'Following' : 'Follow'}
                </Button>
              </div>
            ))}
          </div>
        )}
        <Link to="/search" className="mt-4 flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-300">
          See all suggestions <ArrowUpRight size={14} />
        </Link>
      </section>

      <section className="surface-card p-5">
        <h2 className="section-title mb-4">Trending topics</h2>
        {loading ? (
          <div className="space-y-3">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-4 w-full" />)}</div>
        ) : hashtags.length === 0 ? (
          <p className="text-xs font-medium text-ink-400">Add hashtags to your posts to start trends.</p>
        ) : (
          <div className="space-y-3">
            {hashtags.slice(0, 5).map((item, index) => (
              <Link key={item.tag} to={`/hashtag/${item.tag}`} className="flex items-center gap-3 group">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-brand-50 text-xs font-extrabold text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 truncate text-xs font-extrabold text-ink-800 group-hover:text-brand-600 dark:text-white">
                    <Hash size={11} className="text-brand-500" />{item.tag}
                  </span>
                  <span className="text-[11px] font-medium text-ink-400">{item.count} {item.count === 1 ? 'post' : 'posts'}</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <p className="px-3 text-[11px] leading-relaxed text-ink-400">
        Verve is a community. Be kind, stay curious, and make something worth sharing.
      </p>
    </aside>
  );
}
