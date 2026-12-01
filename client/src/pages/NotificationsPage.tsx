import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AtSign, Bell, Heart, MessageCircle, UserPlus } from 'lucide-react';
import { api } from '../lib/api';
import type { NotificationItem } from '../lib/types';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { timeAgo } from '../lib/utils';

const config: Record<string, { icon: typeof Bell; color: string; text: string }> = {
  follow: { icon: UserPlus, color: 'bg-brand-500', text: 'started following you' },
  like: { icon: Heart, color: 'bg-coral-500', text: 'liked your post' },
  comment: { icon: MessageCircle, color: 'bg-violet-500', text: 'commented on your post' },
  reply: { icon: MessageCircle, color: 'bg-emerald-500', text: 'replied to your comment' },
  mention: { icon: AtSign, color: 'bg-amber-500', text: 'mentioned you' },
};

export function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { unread, setUnread, liveNotification } = useSocket();
  const { success } = useToast();

  const load = () => {
    setLoading(true);
    api.get<{ notifications: NotificationItem[]; unread: number }>('/notifications?limit=50')
      .then((data) => { setItems(data.notifications); setUnread(data.unread); })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  };

  useEffect(load, [liveNotification, setUnread]);

  const markAll = async () => {
    await api.put('/notifications/read-all');
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    setUnread(0);
    success('All notifications marked as read');
  };

  return (
    <div className="space-y-5">
      <div className="surface-card flex items-center gap-4 p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/10"><Bell size={22} /></div>
        <div className="flex-1">
          <h2 className="text-xl font-extrabold text-ink-900 dark:text-white">Notifications</h2>
          <p className="text-xs font-medium text-ink-400">{unread ? `${unread} unread updates` : 'You are all caught up'}</p>
        </div>
        {unread > 0 && <Button variant="ghost" size="sm" onClick={markAll}>Mark all read</Button>}
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-20 rounded-3xl" />)}</div>
      ) : items.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications yet" description="When people interact with your posts, you'll know right here." />
      ) : (
        <div className="surface-card divide-y divide-ink-100 dark:divide-white/[0.06]">
          {items.map((item) => {
            const meta = config[item.type] || config.like;
            const Icon = meta.icon;
            return (
              <Link
                key={item.id}
                to={item.post ? `/post/${item.post}` : `/profile/${item.actor?.username || ''}`}
                onClick={() => {
                  if (!item.read) {
                    api.put(`/notifications/${item.id}/read`).catch(() => undefined);
                    setItems((current) => current.map((n) => n.id === item.id ? { ...n, read: true } : n));
                    setUnread(Math.max(unread - 1, 0));
                  }
                }}
                className={`flex items-start gap-3 p-4 transition hover:bg-ink-50 dark:hover:bg-white/5 ${!item.read ? 'bg-brand-50/50 dark:bg-brand-500/[0.06]' : ''}`}
              >
                <div className="relative">
                  <Avatar user={item.actor} size="md" />
                  <span className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-white ring-2 ring-white dark:ring-ink-900 ${meta.color}`}><Icon size={11} /></span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug text-ink-700 dark:text-ink-100">
                    <span className="font-extrabold">{item.actor?.fullName || 'Someone'}</span> {meta.text}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-ink-400">{timeAgo(item.createdAt)}</p>
                </div>
                {!item.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
