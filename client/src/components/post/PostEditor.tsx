import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImagePlus, Send, X } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import type { Post } from '../../lib/types';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import { emitPostChange, cx } from '../../lib/utils';

type Props = {
  post?: Post;
  onDone: (post?: Post) => void;
  autoFocus?: boolean;
};

type Preview = { id: string; url: string; file?: File; existing?: boolean };

export function PostEditor({ post, onDone, autoFocus }: Props) {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [caption, setCaption] = useState(post?.caption || '');
  const [previews, setPreviews] = useState<Preview[]>(() =>
    (post?.images || []).map((url, index) => ({
      id: `existing-${index}`,
      url,
      existing: true,
    }))
  );
  const [removed, setRemoved] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (autoFocus) textareaRef.current?.focus();
    return () => {
      previews.forEach((preview) => {
        if (preview.file) URL.revokeObjectURL(preview.url);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hashtags = useMemo(
    () => [...new Set(caption.match(/#[\p{L}\p{N}_]+/gu) || [])].slice(0, 12),
    [caption]
  );

  const addFiles = (files: FileList | File[]) => {
    const images = Array.from(files).filter((file) => file.type.startsWith('image/'));
    const available = 6 - previews.length;
    if (!images.length || available <= 0) return;
    setPreviews((current) => [
      ...current,
      ...images.slice(0, available).map((file) => ({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        url: URL.createObjectURL(file),
        file,
      })),
    ]);
  };

  const removePreview = (id: string) => {
    const preview = previews.find((item) => item.id === id);
    if (preview?.file) URL.revokeObjectURL(preview.url);
    if (preview?.existing) {
      setRemoved((current) => [...current, preview.url.split('/').pop() || '']);
    }
    setPreviews((current) => current.filter((item) => item.id !== id));
  };

  const submit = async () => {
    if (!caption.trim() && previews.length === 0) {
      error('Write a caption or add an image first');
      return;
    }
    setSaving(true);
    try {
      const form = new FormData();
      form.append('caption', caption.trim());
      previews.filter((preview) => preview.file).forEach((preview) => form.append('images', preview.file as File));
      if (post && removed.length) form.append('removeImages', JSON.stringify(removed));

      const data = post
        ? await api.put<{ post: Post }>(`/posts/${post.id}`, form)
        : await api.post<{ post: Post }>('/posts', form);
      success(post ? 'Post updated' : 'Your post is live');
      emitPostChange();
      onDone(data.post);
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not publish your post');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <Avatar user={user} size="md" />
        <div>
          <p className="text-sm font-extrabold text-ink-900 dark:text-white">{user?.fullName}</p>
          <p className="text-xs font-medium text-ink-400">@{user?.username} · Public</p>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        value={caption}
        onChange={(event) => setCaption(event.target.value.slice(0, 2200))}
        placeholder="What's worth sharing? Use #hashtags to join a conversation..."
        aria-label="Post caption"
        className="mt-5 min-h-[130px] w-full resize-none bg-transparent text-[15px] leading-relaxed text-ink-900 outline-none placeholder:text-ink-400 dark:text-white"
      />

      <AnimatePresence>
        {previews.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={cx('mb-4 grid gap-2 overflow-hidden', previews.length > 1 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1')}
          >
            {previews.map((preview) => (
              <div key={preview.id} className="group relative aspect-square overflow-hidden rounded-2xl bg-ink-100 dark:bg-white/5">
                <img src={preview.url} alt="Upload preview" className="h-full w-full object-cover" />
                <button
                  onClick={() => removePreview(preview.id)}
                  aria-label="Remove image"
                  className="absolute right-2 top-2 rounded-full bg-ink-950/70 p-1.5 text-white opacity-100 transition hover:bg-coral-500 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={cx(
          'flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed py-4 text-xs font-bold transition',
          dragging
            ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10'
            : 'border-ink-200 text-ink-500 hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:text-ink-400'
        )}
      >
        <ImagePlus size={17} /> Drop images here or click to upload · up to 6
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => { if (event.target.files) addFiles(event.target.files); event.target.value = ''; }}
        />
      </div>

      {hashtags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {hashtags.map((tag) => (
            <span key={tag} className="rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">{tag}</span>
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-ink-100 pt-5 dark:border-white/[0.07]">
        <p className="text-[11px] font-medium text-ink-400">{caption.length}/2200 characters</p>
        <Button onClick={submit} loading={saving} disabled={saving}>
          <Send size={16} /> {post ? 'Save changes' : 'Publish post'}
        </Button>
      </div>
    </div>
  );
}
