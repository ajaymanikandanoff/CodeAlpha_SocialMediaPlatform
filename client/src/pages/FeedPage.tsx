import { useCallback, useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { Pagination, Post, PostPage } from '../lib/types';
import { Composer } from '../components/post/Composer';
import { PostFeed } from '../components/post/PostFeed';
import { useAuth } from '../context/AuthContext';

export function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get<PostPage>('/posts?page=1&limit=8');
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
      const data = await api.get<PostPage>(`/posts?page=${pagination.page + 1}&limit=8`);
      setPosts((current) => [...current, ...data.posts.filter((post) => !current.some((p) => p.id === post.id))]);
      setPagination(data.pagination);
    } finally {
      setMoreLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-3xl border border-brand-500/20 bg-gradient-to-r from-brand-50 to-white p-4 dark:from-brand-500/10 dark:to-transparent">
        <Sparkles size={19} className="shrink-0 text-brand-500" />
        <div>
          <p className="text-sm font-extrabold text-ink-900 dark:text-white">Good to see you, {user?.fullName.split(' ')[0] || 'friend'}.</p>
          <p className="text-xs font-medium text-ink-500 dark:text-ink-300">Here's what your circle is sharing today.</p>
        </div>
      </div>
      <Composer />
      <PostFeed
        posts={posts}
        pagination={pagination}
        loading={moreLoading || loading}
        onLoadMore={loadMore}
        onDeleted={(id) => setPosts((current) => current.filter((post) => post.id !== id))}
        emptyTitle="Your feed is quiet"
        emptyDescription="Follow a few people or publish your first post to get the conversation started."
      />
    </div>
  );
}
