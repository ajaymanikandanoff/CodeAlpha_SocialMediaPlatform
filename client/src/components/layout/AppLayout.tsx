import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { api } from '../../lib/api';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { RightPanel } from './RightPanel';
import { MobileNav } from './MobileNav';

export function AppLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const { setUnread } = useSocket();

  useEffect(() => {
    if (!user) return;
    api.get<{ unread: number }>('/notifications/unread-count')
      .then((data) => setUnread(data.unread))
      .catch(() => undefined);
  }, [user, setUnread]);

  return (
    <div className="min-h-screen bg-[var(--page)]">
      <Sidebar />
      <div className="lg:pl-[254px]">
        <Topbar />
        <div className="mx-auto flex max-w-[1180px] gap-6 px-4 pb-28 pt-4 sm:px-6 lg:px-8 lg:pb-12">
          <main className="min-w-0 flex-1 lg:max-w-[640px]">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </main>
          <RightPanel />
        </div>
      </div>
      <MobileNav />
    </div>
  );
}
