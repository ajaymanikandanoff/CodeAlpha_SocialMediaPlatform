import { useCallback, useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { api } from '../lib/api';
import type { Pagination, Post, PostPage } from '../lib/types';
import { PostFeed } from '../components/post/PostFeed';

export function BookmarksPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get<PostPage>('/posts/saved/bookmarks?limit=8');
      setPosts(data.posts);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    window.addEventListener('verve:post-change', load);
    return () => window.removeEventListener('verve:post-change', load);
  }, [load]);

  const loadMore = async () => {
    if (!pagination?.hasMore || moreLoading) return;
    setMoreLoading(true);
    try {
      const data = await api.get<PostPage>(`/posts/saved/bookmarks?page=${pagination.page + 1}&limit=8`);
      setPosts((current) => [...current, ...data.posts.filter((post) => !current.some((p) => p.id === post.id))]);
      setPagination(data.pagination);
    } finally { setMoreLoading(false); }
  };

  return (
    <div className="space-y-5">
      <div className="surface-card flex items-center gap-4 bg-gradient-to-br from-brand-50 to-white p-6 dark:from-brand-500/10 dark:to-transparent">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-coral-500 text-white shadow-glow"><Bookmark size={21} /></div>
        <div>
          <h2 className="text-xl font-extrabold text-ink-900 dark:text-white">Your bookmarks</h2>
          <p className="text-xs font-medium text-ink-400">Ideas worth coming back to, all in one place.</p>
        </div>
      </div>
      <PostFeed posts={posts} pagination={pagination} loading={moreLoading || loading} onLoadMore={loadMore} emptyTitle="Nothing saved yet" emptyDescription="Tap the bookmark icon on any post to keep it here." emptyIcon={Bookmark} />
    </div>
  );
}
