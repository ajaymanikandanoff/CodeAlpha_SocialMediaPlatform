import { useEffect, useMemo, useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { api, ApiError } from '../../lib/api';
import type { Comment, Post, User } from '../../lib/types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { emitPostChange, timeAgo } from '../../lib/utils';

type Props = { post: Post; open: boolean; onClose: () => void; onCountChange: (delta: number) => void };

export function PostComments({ post, open, onClose, onCountChange }: Props) {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState('');
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    api.get<{ comments: Comment[] }>(`/posts/${post.id}/comments`)
      .then((data) => setComments(data.comments))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [open, post.id]);

  const roots = useMemo(() => comments.filter((comment) => !comment.parent), [comments]);
  const repliesFor = (id: string) => comments.filter((comment) => comment.parent === id);

  const submit = async () => {
    if (!body.trim()) return;
    try {
      const path = replyTo ? `/posts/comments/${replyTo.id}/reply` : `/posts/${post.id}/comments`;
      const payload = replyTo
        ? { body: body.trim(), recipient: replyTo.author.id }
        : { body: body.trim() };
      const data = await api.post<{ comment: Comment }>(path, payload);
      setComments((current) => [...current, data.comment]);
      setBody('');
      setReplyTo(null);
      onCountChange(1);
      emitPostChange();
      success(replyTo ? 'Reply added' : 'Comment added');
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not add comment');
    }
  };

  const remove = async (comment: Comment) => {
    try {
      await api.delete(`/posts/comments/${comment.id}`);
      const removedCount = 1 + repliesFor(comment.id).length;
      setComments((current) => current.filter((item) => item.id !== comment.id && item.parent !== comment.id));
      onCountChange(-removedCount);
      emitPostChange();
      success('Comment deleted');
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not delete comment');
    }
  };

  const like = async (comment: Comment) => {
    try {
      const data = await api.post<{ liked: boolean; likesCount: number }>(`/posts/comments/${comment.id}/like`);
      setComments((current) => current.map((item) =>
        item.id === comment.id ? { ...item, likesCount: data.likesCount } : item
      ));
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not like comment');
    }
  };

  const renderComment = (comment: Comment, isReply = false) => {
    const mine = comment.author.id === user?.id;
    return (
      <div key={comment.id} className={isReply ? 'ml-10 border-l border-ink-100 pl-3 dark:border-white/10' : ''}>
        <div className="flex gap-3 py-3">
          <Avatar user={comment.author} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-xs font-extrabold text-ink-900 dark:text-white">{comment.author.fullName}</span>
              <span className="text-[11px] font-medium text-ink-400">@{comment.author.username}</span>
              <span className="text-[11px] text-ink-400">· {timeAgo(comment.createdAt)}</span>
            </div>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink-700 dark:text-ink-100">{comment.body}</p>
            <div className="mt-2 flex items-center gap-4 text-[11px] font-bold text-ink-400">
              <button onClick={() => like(comment)} className="hover:text-coral-500">♥ {comment.likesCount}</button>
              {!isReply && (
                <button onClick={() => setReplyTo(comment)} className="hover:text-brand-500">Reply</button>
              )}
              {(mine || post.author?.id === user?.id) && (
                <button onClick={() => remove(comment)} className="hover:text-coral-500" aria-label="Delete comment">
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Modal open={open} onClose={onClose} title={`Comments · ${post.commentsCount}`} size="lg">
      <div className="flex h-[min(70vh,620px)] flex-col">
        <div className="flex-1 overflow-y-auto px-5 py-2">
          {loading ? (
            <div className="space-y-3 py-4">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-14 w-full" />)}</div>
          ) : roots.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-bold text-ink-800 dark:text-white">Start the conversation</p>
              <p className="mt-1 text-sm text-ink-400">Be the first to leave a thoughtful comment.</p>
            </div>
          ) : (
            roots.map((comment) => (
              <div key={comment.id} className="border-b border-ink-100 last:border-0 dark:border-white/[0.06]">
                {renderComment(comment)}
                {repliesFor(comment.id).map((reply) => renderComment(reply, true))}
              </div>
            ))
          )}
        </div>

        <div className="border-t border-ink-100 p-4 dark:border-white/[0.07]">
          {replyTo && (
            <div className="mb-2 flex items-center justify-between rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
              Replying to @{replyTo.author.username}
              <button onClick={() => setReplyTo(null)} aria-label="Cancel reply">✕</button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Avatar user={user as User} size="sm" />
            <input
              value={body}
              onChange={(event) => setBody(event.target.value.slice(0, 600))}
              onKeyDown={(event) => { if (event.key === 'Enter') submit(); }}
              placeholder={replyTo ? 'Write a reply...' : 'Add a comment...'}
              aria-label="Comment text"
              className="input-field !py-2.5"
            />
            <Button size="sm" onClick={submit} disabled={!body.trim()} aria-label="Post comment">
              <Send size={16} />
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
