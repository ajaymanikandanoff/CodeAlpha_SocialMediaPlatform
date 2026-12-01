import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AtSign, Bell, Heart, MessageCircle, UserPlus, X } from 'lucide-react';
import { api } from '../../lib/api';
import type { NotificationItem } from '../../lib/types';
import { timeAgo } from '../../lib/utils';
import { useSocket } from '../../context/SocketContext';
import { useToast } from '../../context/ToastContext';
import { Avatar } from '../ui/Avatar';
import { Skeleton } from '../ui/Skeleton';

type Props = { open: boolean; onClose: () => void };

const config: Record<string, { icon: typeof Bell; color: string; text: string }> = {
  follow: { icon: UserPlus, color: 'bg-brand-500', text: 'started following you' },
  like: { icon: Heart, color: 'bg-coral-500', text: 'liked your post' },
  comment: { icon: MessageCircle, color: 'bg-violet-500', text: 'commented on your post' },
  reply: { icon: MessageCircle, color: 'bg-emerald-500', text: 'replied to your comment' },
  mention: { icon: AtSign, color: 'bg-amber-500', text: 'mentioned you' },
};

export function NotificationPanel({ open, onClose }: Props) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { unread, setUnread, liveNotification } = useSocket();
  const { success } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    api.get<{ notifications: NotificationItem[]; unread: number }>('/notifications?limit=20')
      .then((data) => { setItems(data.notifications); setUnread(data.unread); })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [open, setUnread, liveNotification]);

  const markAll = async () => {
    await api.put('/notifications/read-all');
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    setUnread(0);
    success('All caught up');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Notifications">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink-950/45 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="absolute right-0 top-0 flex h-full w-[min(420px,100vw)] flex-col border-l border-ink-200 bg-white shadow-2xl dark:border-white/10 dark:bg-ink-900"
          >
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-5 dark:border-white/[0.07]">
              <div>
                <h2 className="text-lg font-extrabold text-ink-900 dark:text-white">Notifications</h2>
                <p className="text-xs font-medium text-ink-400">{unread ? `${unread} unread` : 'You are all caught up'}</p>
              </div>
              <div className="flex items-center gap-2">
                {unread > 0 && (
                  <button onClick={markAll} className="text-xs font-bold text-brand-600 hover:underline dark:text-brand-300">Mark all read</button>
                )}
                <button onClick={onClose} className="icon-button" aria-label="Close notifications"><X size={19} /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {loading ? (
                <div className="space-y-2">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-20 w-full rounded-2xl" />)}</div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-8 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-500 dark:bg-brand-500/10">
                    <Bell size={26} />
                  </div>
                  <p className="mt-4 font-bold text-ink-800 dark:text-white">Nothing here yet</p>
                  <p className="mt-1 text-sm text-ink-400">Likes, comments and new followers will show up here.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {items.map((item) => {
                    const meta = config[item.type] || config.like;
                    const Icon = meta.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={async () => {
                          if (!item.read) {
                            await api.put(`/notifications/${item.id}/read`).catch(() => undefined);
                            setItems((current) => current.map((n) => n.id === item.id ? { ...n, read: true } : n));
                            setUnread(Math.max(unread - 1, 0));
                          }
                          onClose();
                          navigate(item.post ? `/post/${item.post}` : `/profile/${item.actor?.username || ''}`);
                        }}
                        className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition hover:bg-ink-50 dark:hover:bg-white/5 ${!item.read ? 'bg-brand-50/70 dark:bg-brand-500/[0.07]' : ''}`}
                      >
                        <div className="relative">
                          <Avatar user={item.actor} size="md" />
                          <span className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-white ring-2 ring-white dark:ring-ink-900 ${meta.color}`}>
                            <Icon size={11} />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-snug text-ink-700 dark:text-ink-100">
                            <span className="font-extrabold">{item.actor?.fullName || 'Someone'}</span> {meta.text}
                          </p>
                          <p className="mt-1 text-[11px] font-medium text-ink-400">{timeAgo(item.createdAt)}</p>
                        </div>
                        {!item.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
