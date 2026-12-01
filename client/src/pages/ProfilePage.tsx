import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, Grid2X2, Image as ImageIcon, Lock, MapPin, Settings2, UserPlus } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { Pagination, Post, PostPage, User } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { PostFeed } from '../components/post/PostFeed';
import { fullDate, cx } from '../lib/utils';

type ProfileResponse = { user: User; isFollowing: boolean; canSeePosts: boolean };

export function ProfilePage() {
  const { username = '' } = useParams();
  const { user: me, setUser } = useAuth();
  const { success, error } = useToast();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);
  const [tab, setTab] = useState<'posts' | 'media'>('posts');
  const [followBusy, setFollowBusy] = useState(false);

  const loadPosts = useCallback(async () => {
    const data = await api.get<PostPage>(`/posts/user/${encodeURIComponent(username)}?limit=9`);
    setPosts(data.posts);
    setPagination(data.pagination);
  }, [username]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get<ProfileResponse>(`/users/${encodeURIComponent(username)}`),
      loadPosts(),
    ])
      .then(([profileData]) => setProfile(profileData))
      .catch((err) => error(err instanceof ApiError ? err.message : 'Could not load profile'))
      .finally(() => setLoading(false));
    window.addEventListener('verve:post-change', loadPosts);
    return () => window.removeEventListener('verve:post-change', loadPosts);
  }, [username, loadPosts]);

  const toggleFollow = async () => {
    if (!profile) return;
    setFollowBusy(true);
    try {
      const data = await api.post<{ isFollowing: boolean }>(`/users/${profile.user.id}/follow`);
      setProfile((current) => current ? ({
        ...current,
        isFollowing: data.isFollowing,
        canSeePosts: data.isFollowing ? true : current.canSeePosts,
        user: {
          ...current.user,
          followersCount: current.user.followersCount + (data.isFollowing ? 1 : -1),
        },
      }) : current);
      if (data.isFollowing) await loadPosts();
      success(data.isFollowing ? `Following @${profile.user.username}` : `Unfollowed @${profile.user.username}`);
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not update follow');
    } finally {
      setFollowBusy(false);
    }
  };

  const loadMore = async () => {
    if (!pagination?.hasMore || moreLoading) return;
    setMoreLoading(true);
    try {
      const data = await api.get<PostPage>(`/posts/user/${encodeURIComponent(username)}?page=${pagination.page + 1}&limit=9`);
      setPosts((current) => [...current, ...data.posts.filter((post) => !current.some((p) => p.id === post.id))]);
      setPagination(data.pagination);
    } finally {
      setMoreLoading(false);
    }
  };

  if (loading || !profile) {
    return <div className="space-y-4"><Skeleton className="h-64 rounded-[28px]" /><Skeleton className="h-32 rounded-[28px]" /><Skeleton className="h-72 rounded-[28px]" /></div>;
  }

  const { user } = profile;
  const isSelf = me?.id === user.id;
  const visiblePosts = tab === 'media' ? posts.filter((post) => post.images.length > 0) : posts;

  return (
    <div className="space-y-5">
      <section className="surface-card overflow-hidden">
        <div className="relative h-36 bg-gradient-to-br from-brand-600 via-violet-500 to-coral-500 sm:h-44">
          <div className="grid-pattern absolute inset-0 opacity-25" />
          {user.coverUrl && <img src={user.coverUrl} alt="Cover" className="h-full w-full object-cover" />}
          <div className="absolute -bottom-10 left-5 rounded-full border-4 border-white bg-white dark:border-ink-900 dark:bg-ink-900">
            <Avatar user={user} size="2xl" />
          </div>
          {isSelf && (
            <Link to="/settings/edit-profile" className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-2xl bg-ink-950/40 px-3 py-2 text-xs font-bold text-white backdrop-blur transition hover:bg-ink-950/60">
              <Settings2 size={15} /> Edit profile
            </Link>
          )}
        </div>

        <div className="px-5 pb-5 pt-12 sm:px-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink-900 dark:text-white">
                {user.fullName}
                {user.postsCount > 20 && <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-extrabold text-white">✦</span>}
              </h2>
              <p className="mt-0.5 text-sm font-semibold text-ink-400">@{user.username}</p>
            </div>
            {isSelf ? (
              <Link to="/settings/edit-profile"><Button variant="ghost" size="sm"><Settings2 size={15} /> Edit profile</Button></Link>
            ) : (
              <Button size="sm" variant={profile.isFollowing ? 'ghost' : 'primary'} onClick={toggleFollow} loading={followBusy}>
                <UserPlus size={15} /> {profile.isFollowing ? 'Following' : 'Follow'}
              </Button>
            )}
          </div>

          {user.bio && <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-700 dark:text-ink-200">{user.bio}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-ink-400">
            {user.location && <span className="flex items-center gap-1.5"><MapPin size={14} /> {user.location}</span>}
            {user.website && <a href={`https://${user.website.replace(/^https?:\/\//, '')}`} target="_blank" rel="noreferrer" className="text-brand-500 hover:underline">{user.website}</a>}
            <span className="flex items-center gap-1.5"><CalendarDays size={14} /> Joined {fullDate(user.createdAt)}</span>
            {user.isPrivate && <span className="flex items-center gap-1.5 rounded-full bg-ink-100 px-2.5 py-1 dark:bg-white/10"><Lock size={12} /> Private account</span>}
          </div>

          <div className="mt-6 flex gap-7">
            <Link to={`/profile/${user.username}`} className="text-sm font-bold text-ink-900 dark:text-white"><span>{user.postsCount}</span> <span className="font-medium text-ink-400">posts</span></Link>
            <Link to={`/followers/${user.username}`} className="text-sm font-bold text-ink-900 dark:text-white"><span>{user.followersCount.toLocaleString()}</span> <span className="font-medium text-ink-400">followers</span></Link>
            <Link to={`/following/${user.username}`} className="text-sm font-bold text-ink-900 dark:text-white"><span>{user.followingCount.toLocaleString()}</span> <span className="font-medium text-ink-400">following</span></Link>
          </div>
        </div>
      </section>

      <div className="flex gap-2 border-b border-ink-200/70 pb-3 dark:border-white/[0.07]">
        {([
          { id: 'posts', label: 'Posts', icon: Grid2X2 },
          { id: 'media', label: 'Media', icon: ImageIcon },
        ] as const).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cx('flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition', tab === id ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300' : 'text-ink-400 hover:text-ink-700 dark:hover:text-white')}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {!profile.canSeePosts ? (
        <div className="surface-card flex flex-col items-center py-16 text-center">
          <Lock size={28} className="text-brand-500" />
          <p className="mt-4 font-extrabold text-ink-900 dark:text-white">This account is private</p>
          <p className="mt-1 text-sm text-ink-400">Follow @{user.username} to see their posts.</p>
        </div>
      ) : (
        <PostFeed
          posts={visiblePosts}
          pagination={tab === 'posts' ? pagination : null}
          loading={moreLoading}
          onLoadMore={loadMore}
          onDeleted={(id) => setPosts((current) => current.filter((post) => post.id !== id))}
          emptyTitle={tab === 'media' ? 'No media yet' : 'No posts yet'}
          emptyDescription={isSelf ? 'Your first post is one click away.' : `${user.fullName} hasn't posted yet.`}
        />
      )}
    </div>
  );
}
