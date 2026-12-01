import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bookmark, Compass, Home, LogOut, Moon, PenSquare, Search, Settings, Sun, UserRound, Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { Avatar } from '../ui/Avatar';
import { Brand } from './Brand';
import { cx } from '../../lib/utils';

const navItems = [
  { to: '/feed', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { success } = useToast();
  const navigate = useNavigate();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[254px] flex-col border-r border-ink-200/60 bg-white/80 px-4 py-6 backdrop-blur-xl dark:border-white/[0.06] dark:bg-ink-950/80 lg:flex">
      <Brand className="mb-8 px-3" />

      <nav className="flex-1 space-y-1.5" aria-label="Primary navigation">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => cx(
              'group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition',
              isActive
                ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-glow'
                : 'text-ink-600 hover:bg-brand-50 hover:text-brand-600 dark:text-ink-300 dark:hover:bg-white/5 dark:hover:text-white'
            )}
          >
            <Icon size={19} strokeWidth={2.1} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        onClick={() => navigate('/create')}
        className="btn-primary mt-5 w-full !py-3.5"
      >
        <PenSquare size={18} /> Create post
      </button>

      <div className="mt-5 rounded-3xl border border-ink-100 bg-ink-50/60 p-3 dark:border-white/[0.06] dark:bg-white/[0.03]">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(user ? `/profile/${user.username}` : '/feed')} aria-label="Open profile">
            <Avatar user={user} size="md" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{user?.fullName}</p>
            <p className="truncate text-xs font-medium text-ink-400">@{user?.username}</p>
          </div>
          <button
            onClick={toggleTheme}
            className="icon-button"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
        <button
          onClick={async () => { await logout(); success('Signed out'); navigate('/'); }}
          className="mt-3 flex w-full items-center gap-2 rounded-xl px-2 py-2 text-xs font-bold text-ink-500 transition hover:bg-white hover:text-coral-500 dark:hover:bg-white/5"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>

      <NavLink to={user ? `/profile/${user.username}` : '/feed'} className="sr-only">
        <UserRound /> Profile
      </NavLink>
    </aside>
  );
}
