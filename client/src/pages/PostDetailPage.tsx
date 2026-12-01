import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { Post } from '../lib/types';
import { PostCard } from '../components/post/PostCard';
import { PostSkeleton } from '../components/ui/Skeleton';

export function PostDetailPage() {
  const { id = '' } = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<{ post: Post }>(`/posts/${id}`)
      .then((data) => setPost(data.post))
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Post not found'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="space-y-5">
      <Link to="/feed" className="inline-flex items-center gap-2 text-sm font-bold text-ink-500 transition hover:text-brand-600">
        <ArrowLeft size={17} /> Back to feed
      </Link>
      {loading ? <PostSkeleton /> : error ? (
        <div className="surface-card p-10 text-center">
          <p className="font-bold text-ink-900 dark:text-white">{error}</p>
        </div>
      ) : post ? <PostCard post={post} /> : null}
    </div>
  );
}
