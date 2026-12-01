import { NavLink, useNavigate } from 'react-router-dom';
import { Bell, Compass, Home, PenSquare, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { cx } from '../../lib/utils';

export function MobileNav() {
  const { user } = useAuth();
  const { unread } = useSocket();
  const navigate = useNavigate();
  const items = [
    { to: '/feed', icon: Home, label: 'Home' },
    { to: '/explore', icon: Compass, label: 'Explore' },
    { to: '/create', icon: PenSquare, label: 'Create', primary: true },
    { to: '/notifications', icon: Bell, label: 'Alerts', badge: unread },
    { to: `/profile/${user?.username || 'me'}`, icon: UserRound, label: 'Profile' },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-ink-200/70 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),0.35rem)] pt-2 backdrop-blur-xl dark:border-white/[0.07] dark:bg-ink-950/95 lg:hidden">
      {items.map(({ to, icon: Icon, label, badge, primary }) => (
        <NavLink
          key={label}
          to={to}
          className={({ isActive }) => cx(
            'relative flex min-w-[56px] flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-[10px] font-bold transition',
            primary && '-mt-6 h-14 w-14 justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-coral-500 text-white shadow-glow',
            !primary && (isActive ? 'text-brand-600 dark:text-brand-300' : 'text-ink-400')
          )}
        >
          <Icon size={primary ? 22 : 20} />
          <span>{label}</span>
          {Boolean(badge) && !primary && (
            <span className="absolute right-2 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-coral-500 px-1 text-[9px] font-extrabold text-white">
              {badge}
            </span>
          )}
        </NavLink>
      ))}
      <button onClick={() => navigate('/search')} className="sr-only">Search</button>
    </nav>
  );
}
