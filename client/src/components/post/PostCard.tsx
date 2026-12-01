import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark, Heart, MessageCircle, MoreHorizontal, Pencil, Flag, Share2, Trash2,
} from 'lucide-react';
import type { Post } from '../../lib/types';
import { api, ApiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Avatar } from '../ui/Avatar';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { PostEditor } from './PostEditor';
import { PostComments } from './PostComments';
import { ImageViewer } from './ImageViewer';
import { Field } from '../ui/Field';
import { compactNumber, cx, emitPostChange, highlightHashtags, timeAgo } from '../../lib/utils';

type Props = { post: Post; onDeleted?: (id: string) => void; compact?: boolean };

export function PostCard({ post, onDeleted, compact }: Props) {
  const { user } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [current, setCurrent] = useState(post);
  const [menuOpen, setMenuOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('Inappropriate content');
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [burst, setBurst] = useState(false);

  const toggleLike = async () => {
    try {
      const data = await api.post<{ liked: boolean; likesCount: number }>(`/posts/${current.id}/like`);
      setCurrent((value) => ({ ...value, likedByMe: data.liked, likesCount: data.likesCount }));
      if (data.liked) { setBurst(true); window.setTimeout(() => setBurst(false), 650); }
      emitPostChange();
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not update like');
    }
  };

  const toggleBookmark = async () => {
    try {
      const data = await api.post<{ bookmarked: boolean }>(`/posts/${current.id}/bookmark`);
      setCurrent((value) => ({ ...value, bookmarkedByMe: data.bookmarked }));
      success(data.bookmarked ? 'Saved to your bookmarks' : 'Removed from bookmarks');
      emitPostChange();
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not update bookmark');
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/post/${current.id}`;
    try {
      await navigator.clipboard.writeText(url);
      success('Post link copied to clipboard');
    } catch {
      window.prompt('Copy this link', url);
    }
  };

  const remove = async () => {
    setMenuOpen(false);
    try {
      await api.delete(`/posts/${current.id}`);
      onDeleted?.(current.id);
      emitPostChange();
      success('Post deleted');
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not delete post');
    }
  };

  const report = async () => {
    try {
      await api.post(`/posts/${current.id}/report`, { reason });
      setReportOpen(false);
      success('Report submitted');
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not submit report');
    }
  };

  const likePostOnDoubleClick = () => {
    if (!current.likedByMe) toggleLike();
    setBurst(true);
    window.setTimeout(() => setBurst(false), 650);
  };

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className={cx('surface-card overflow-hidden', compact ? '' : 'p-4 sm:p-5')}
      >
        <div className="flex items-start gap-3">
          <button onClick={() => navigate(`/profile/${current.author?.username || ''}`)}>
            <Avatar user={current.author} size="md" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-1.5">
              <Link to={`/profile/${current.author?.username || ''}`} className="truncate text-sm font-extrabold text-ink-900 hover:text-brand-600 dark:text-white">
                {current.author?.fullName || 'Unknown user'}
              </Link>
              <span className="text-xs font-medium text-ink-400">@{current.author?.username}</span>
              <span className="text-xs text-ink-400">· {timeAgo(current.createdAt)}</span>
            </div>
            {current.author?.bio && <p className="mt-0.5 truncate text-[11px] font-medium text-ink-400">{current.author.bio}</p>}
          </div>

          <div className="relative">
            <button onClick={() => setMenuOpen((value) => !value)} className="icon-button" aria-label="Post options" aria-expanded={menuOpen}>
              <MoreHorizontal size={20} />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -6 }}
                  className="absolute right-0 top-10 z-20 w-44 overflow-hidden rounded-2xl border border-ink-100 bg-white p-1.5 shadow-2xl dark:border-white/10 dark:bg-ink-800"
                >
                  {current.isMine && (
                    <>
                      <button onClick={() => { setMenuOpen(false); setEditOpen(true); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-ink-700 transition hover:bg-ink-50 dark:text-ink-100 dark:hover:bg-white/5">
                        <Pencil size={14} /> Edit post
                      </button>
                      <button onClick={remove} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-coral-500 transition hover:bg-coral-500/10">
                        <Trash2 size={14} /> Delete post
                      </button>
                    </>
                  )}
                  <button onClick={() => { setMenuOpen(false); share(); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-ink-700 transition hover:bg-ink-50 dark:text-ink-100 dark:hover:bg-white/5">
                    <Share2 size={14} /> Copy link
                  </button>
                  <button onClick={() => { setMenuOpen(false); setReportOpen(true); }} disabled={current.isMine} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-ink-500 transition hover:bg-ink-50 disabled:hidden dark:text-ink-300 dark:hover:bg-white/5">
                    <Flag size={14} /> Report post
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {current.caption && (
          <p className="mt-4 whitespace-pre-wrap text-[14px] leading-[1.7] text-ink-700 dark:text-ink-100">
            {highlightHashtags(current.caption)}
          </p>
        )}

        {current.images.length > 0 && (
          <div
            onDoubleClick={likePostOnDoubleClick}
            className={cx(
              'relative mt-4 grid cursor-zoom-in gap-1 overflow-hidden rounded-2xl bg-ink-100 dark:bg-white/5',
              current.images.length === 1 ? 'grid-cols-1' : current.images.length === 2 ? 'grid-cols-2' : 'grid-cols-2'
            )}
          >
            {current.images.slice(0, 4).map((image, index) => (
              <button
                key={image}
                onClick={() => setViewerIndex(index)}
                className={cx('group relative overflow-hidden', current.images.length === 3 && index === 0 && 'row-span-2')}
                aria-label={`View image ${index + 1}`}
              >
                <img src={image} alt="Post content" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                {index === 3 && current.images.length > 4 && (
                  <span className="absolute inset-0 flex items-center justify-center bg-ink-950/60 text-lg font-extrabold text-white">
                    +{current.images.length - 4}
                  </span>
                )}
              </button>
            ))}
            <AnimatePresence>
              {burst && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1.25 }}
                  exit={{ opacity: 0, scale: 1.6 }}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <Heart size={90} fill="#ff5470" className="text-coral-500 drop-shadow-2xl" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <div className="mt-4 flex items-center gap-1 sm:gap-2">
          <button
            onClick={toggleLike}
            aria-label={current.likedByMe ? 'Unlike post' : 'Like post'}
            aria-pressed={current.likedByMe}
            className={cx(
              'flex items-center gap-2 rounded-2xl px-2.5 py-2 text-xs font-bold transition sm:px-3',
              current.likedByMe
                ? 'bg-coral-500/10 text-coral-500'
                : 'text-ink-500 hover:bg-coral-500/10 hover:text-coral-500 dark:text-ink-300'
            )}
          >
            <motion.span animate={current.likedByMe ? { scale: [1, 1.35, 1] } : { scale: 1 }} transition={{ duration: 0.35 }}>
              <Heart size={19} fill={current.likedByMe ? 'currentColor' : 'none'} />
            </motion.span>
            <span className="hidden sm:inline">{compactNumber(current.likesCount)}</span>
          </button>
          <button
            onClick={() => setCommentsOpen(true)}
            className="flex items-center gap-2 rounded-2xl px-2.5 py-2 text-xs font-bold text-ink-500 transition hover:bg-brand-500/10 hover:text-brand-600 dark:text-ink-300 sm:px-3"
            aria-label="View comments"
          >
            <MessageCircle size={19} />
            <span className="hidden sm:inline">{compactNumber(current.commentsCount)}</span>
          </button>
          <button onClick={share} className="flex items-center gap-2 rounded-2xl px-2.5 py-2 text-xs font-bold text-ink-500 transition hover:bg-emerald-500/10 hover:text-emerald-600 dark:text-ink-300 sm:px-3" aria-label="Share post">
            <Share2 size={18} />
          </button>
          <button
            onClick={toggleBookmark}
            aria-label={current.bookmarkedByMe ? 'Remove bookmark' : 'Bookmark post'}
            aria-pressed={current.bookmarkedByMe}
            className={cx(
              'ml-auto flex items-center gap-2 rounded-2xl px-2.5 py-2 text-xs font-bold transition sm:px-3',
              current.bookmarkedByMe ? 'text-brand-600 dark:text-brand-300' : 'text-ink-500 hover:text-brand-600 dark:text-ink-300'
            )}
          >
            <Bookmark size={18} fill={current.bookmarkedByMe ? 'currentColor' : 'none'} />
          </button>
        </div>

        {current.commentsCount > 0 && (
          <button
            onClick={() => setCommentsOpen(true)}
            className="mt-1 block text-xs font-semibold text-ink-400 transition hover:text-brand-500"
          >
            View all {current.commentsCount} {current.commentsCount === 1 ? 'comment' : 'comments'}
          </button>
        )}
      </motion.article>

      <PostComments
        post={current}
        open={commentsOpen}
        onClose={() => setCommentsOpen(false)}
        onCountChange={(delta) => setCurrent((value) => ({ ...value, commentsCount: Math.max(value.commentsCount + delta, 0) }))}
      />
      <ImageViewer images={current.images} index={viewerIndex} onClose={() => setViewerIndex(null)} />

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit post" size="lg">
        <PostEditor post={current} onDone={(updated) => { if (updated) setCurrent(updated); setEditOpen(false); }} />
      </Modal>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report this post" size="sm">
        <div className="space-y-4 p-6">
          <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-300">Tell us why this post should be reviewed. Your report is confidential.</p>
          <label htmlFor="report-reason" className="block text-xs font-bold text-ink-700 dark:text-ink-200">Reason</label>
          <select id="report-reason" className="input-field" value={reason} onChange={(event) => setReason(event.target.value)}>
            <option>Inappropriate content</option>
            <option>Spam or scam</option>
            <option>Harassment or hate</option>
            <option>Misinformation</option>
            <option>Other</option>
          </select>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setReportOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={report}>Submit report</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
