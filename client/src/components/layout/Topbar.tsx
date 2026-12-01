import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';
import { Brand } from './Brand';
import { NotificationPanel } from './NotificationPanel';
import { Avatar } from '../ui/Avatar';

const titles: Record<string, string> = {
  '/feed': 'Your feed',
  '/explore': 'Explore',
  '/notifications': 'Notifications',
  '/bookmarks': 'Bookmarks',
  '/search': 'Search',
  '/create': 'Create post',
  '/settings': 'Settings',
};

export function Topbar() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unread } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();
  const [panelOpen, setPanelOpen] = useState(false);
  const [query, setQuery] = useState('');

  const title = titles[location.pathname]
    || (location.pathname.startsWith('/profile/') ? 'Profile'
      : location.pathname.startsWith('/settings/') ? 'Edit profile'
        : location.pathname.startsWith('/post/') ? 'Post'
          : location.pathname.startsWith('/followers/') ? 'Followers'
            : location.pathname.startsWith('/following/') ? 'Following'
              : location.pathname.startsWith('/hashtag/') ? `#${location.pathname.split('/').pop()}`
                : 'Verve');

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink-200/60 bg-[var(--page)]/90 px-4 backdrop-blur-xl dark:border-white/[0.06] lg:hidden">
        <Brand compact />
        <div className="ml-auto flex items-center gap-1">
          <button onClick={() => navigate('/search')} className="icon-button" aria-label="Search"><Search size={20} /></button>
          <button onClick={toggleTheme} className="icon-button" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={() => setPanelOpen(true)} className="icon-button relative" aria-label="Notifications">
            <Bell size={20} />
            {unread > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-coral-500 ring-2 ring-[var(--page)]" />}
          </button>
          <button onClick={() => navigate(user ? `/profile/${user.username}` : '/feed')} aria-label="Profile">
            <Avatar user={user} size="sm" />
          </button>
        </div>
      </header>

      <div className="sticky top-0 z-20 hidden items-center justify-between border-b border-ink-200/50 bg-[var(--page)]/85 px-8 py-4 backdrop-blur-xl dark:border-white/[0.05] lg:flex">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink-900 dark:text-white">{title}</h1>
          <p className="text-xs font-medium text-ink-400">A little closer to the people you care about.</p>
        </div>
        <div className="flex items-center gap-3">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (query.trim()) { navigate(`/search?q=${encodeURIComponent(query.trim())}`); setQuery(''); }
            }}
            className="relative"
          >
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Verve"
              aria-label="Search Verve"
              className="w-56 rounded-2xl border border-ink-200/70 bg-white/80 py-2.5 pl-10 pr-4 text-xs font-semibold outline-none transition focus:w-72 focus:border-brand-500 dark:border-white/10 dark:bg-white/[0.04]"
            />
          </form>
          <button onClick={() => setPanelOpen(true)} className="icon-button relative" aria-label="Open notifications">
            <Bell size={20} />
            {unread > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-coral-500 px-1 text-[9px] font-extrabold text-white">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
        </div>
      </div>

      <NotificationPanel open={panelOpen} onClose={() => setPanelOpen(false)} />
    </>
  );
}

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="icon-button" aria-label="Open menu"><Menu /></button>;
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="icon-button" aria-label="Close"><X /></button>;
}
