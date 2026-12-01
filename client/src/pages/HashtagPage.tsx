import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Hash, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { PostPage } from '../lib/types';
import { PostFeed } from '../components/post/PostFeed';

export function HashtagPage() {
  const { tag = '' } = useParams();
  const [data, setData] = useState<PostPage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get<PostPage>(`/posts/hashtag/${encodeURIComponent(tag)}`)
      .then(setData)
      .catch(() => setData({ posts: [], pagination: { page: 1, limit: 12, total: 0, hasMore: false } }))
      .finally(() => setLoading(false));
  }, [tag]);

  return (
    <div className="space-y-5">
      <div className="surface-card flex items-center gap-4 bg-gradient-to-br from-brand-50 to-white p-6 dark:from-brand-500/10 dark:to-transparent">
        <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500 to-coral-500 text-white shadow-glow"><Hash size={25} /></div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-500">Trending topic</p>
          <h2 className="text-2xl font-extrabold text-ink-900 dark:text-white">#{tag}</h2>
          <p className="mt-1 text-xs font-medium text-ink-400">{data?.pagination.total || 0} posts in this conversation</p>
        </div>
        <Sparkles className="ml-auto hidden text-coral-400 sm:block" />
      </div>
      <PostFeed posts={data?.posts || []} pagination={data?.pagination} loading={loading} emptyTitle="Quiet topic" emptyDescription="No public posts use this hashtag yet." />
    </div>
  );
}
