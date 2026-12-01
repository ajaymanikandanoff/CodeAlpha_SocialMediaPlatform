import { useEffect, useRef, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import type { Post, Pagination } from '../../lib/types';
import { PostCard } from './PostCard';
import { PostSkeleton } from '../ui/Skeleton';
import { EmptyState } from '../ui/EmptyState';
import { Button } from '../ui/Button';
import type { LucideIcon } from 'lucide-react';

type Props = {
  posts: Post[];
  pagination?: Pagination | null;
  loading: boolean;
  onLoadMore?: () => void;
  onDeleted?: (id: string) => void;
  emptyIcon?: LucideIcon;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
};

export function PostFeed({
  posts, pagination, loading, onLoadMore, onDeleted,
  emptyIcon = Loader2, emptyTitle = 'Nothing here yet',
  emptyDescription = 'New posts will appear here as the community grows.', emptyAction,
}: Props) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!onLoadMore || !pagination?.hasMore || loading) return;
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) onLoadMore();
    }, { rootMargin: '300px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [onLoadMore, pagination?.hasMore, loading, posts.length]);

  if (loading && posts.length === 0) {
    return <div className="space-y-5">{[1, 2].map((n) => <PostSkeleton key={n} />)}</div>;
  }

  if (posts.length === 0) {
    return <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <div className="space-y-5">
      {posts.map((post) => <PostCard key={post.id} post={post} onDeleted={onDeleted} />)}
      {pagination?.hasMore && (
        <div ref={sentinelRef} className="flex justify-center pt-2">
          <Button variant="ghost" onClick={onLoadMore} loading={loading}>
            {loading ? 'Loading...' : 'Load more posts'}
          </Button>
        </div>
      )}
    </div>
  );
}
