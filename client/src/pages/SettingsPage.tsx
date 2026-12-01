import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, LogOut, Moon, ShieldCheck, Sun, Trash2, UserRound } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Modal } from '../components/ui/Modal';
import { cx } from '../lib/utils';

type Tab = 'account' | 'privacy' | 'appearance' | 'security';

export function SettingsPage() {
  const { user, setUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('account');
  const [isPrivate, setIsPrivate] = useState(Boolean(user?.isPrivate));
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const savePrivacy = async (value: boolean) => {
    setIsPrivate(value);
    try {
      const data = await api.put<{ user: { isPrivate: boolean } }>('/users/me/privacy', { isPrivate: value });
      setUser(user ? { ...user, isPrivate: data.user.isPrivate } : null);
      success(value ? 'Account is now private' : 'Account is now public');
    } catch (err) {
      setIsPrivate(!value);
      error(err instanceof ApiError ? err.message : 'Could not update privacy');
    }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api.put('/users/me/password', password);
      setPassword({ currentPassword: '', newPassword: '' });
      success('Password changed successfully');
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not change password');
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    try {
      await api.delete('/users/me');
      await logout();
      success('Account deleted');
      navigate('/');
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not delete account');
    }
  };

  const tabs: { id: Tab; label: string; icon: typeof UserRound }[] = [
    { id: 'account', label: 'Account', icon: UserRound },
    { id: 'privacy', label: 'Privacy', icon: ShieldCheck },
    { id: 'appearance', label: 'Appearance', icon: Sun },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
      <nav className="flex gap-2 overflow-x-auto scrollbar-none lg:flex-col" aria-label="Settings sections">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cx('flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left text-xs font-bold transition', tab === id ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-glow' : 'text-ink-500 hover:bg-brand-50 hover:text-brand-600 dark:text-ink-300 dark:hover:bg-white/5')}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </nav>

      <div className="surface-card p-6 sm:p-8">
        {tab === 'account' && (
          <div>
            <h2 className="text-lg font-extrabold text-ink-900 dark:text-white">Account details</h2>
            <p className="mt-1 text-sm text-ink-400">Your public identity on Verve.</p>
            <dl className="mt-7 space-y-4">
              {[
                ['Full name', user?.fullName || '—'],
                ['Username', `@${user?.username || ''}`],
                ['Email', user?.email || '—'],
                ['Member since', user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-2xl bg-ink-50/70 px-4 py-3 dark:bg-white/[0.03]">
                  <dt className="text-xs font-bold text-ink-400">{label}</dt>
                  <dd className="text-sm font-bold text-ink-900 dark:text-white">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => navigate('/settings/edit-profile')}>Edit profile</Button>
              <Button variant="ghost" onClick={async () => { await logout(); navigate('/'); }}><LogOut size={16} /> Sign out</Button>
            </div>
          </div>
        )}

        {tab === 'privacy' && (
          <div>
            <h2 className="text-lg font-extrabold text-ink-900 dark:text-white">Privacy</h2>
            <p className="mt-1 text-sm text-ink-400">Control who can see your posts and profile activity.</p>
            <label className="mt-7 flex cursor-pointer items-center justify-between gap-5 rounded-2xl border border-ink-100 p-5 dark:border-white/10">
              <span>
                <span className="block text-sm font-extrabold text-ink-900 dark:text-white">Private account</span>
                <span className="mt-1 block text-xs leading-relaxed text-ink-400">Only approved followers can see your posts. Public posts in Explore will be hidden.</span>
              </span>
              <span className="relative">
                <input type="checkbox" checked={isPrivate} onChange={(event) => savePrivacy(event.target.checked)} className="peer sr-only" />
                <span className="block h-7 w-12 rounded-full bg-ink-200 transition peer-checked:bg-brand-500 dark:bg-white/10" />
                <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
              </span>
            </label>
          </div>
        )}

        {tab === 'appearance' && (
          <div>
            <h2 className="text-lg font-extrabold text-ink-900 dark:text-white">Appearance</h2>
            <p className="mt-1 text-sm text-ink-400">Make Verve feel like yours.</p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {([
                { id: 'light', label: 'Light', icon: Sun, desc: 'Bright and airy' },
                { id: 'dark', label: 'Dark', icon: Moon, desc: 'Easy on the eyes' },
              ] as const).map(({ id, label, icon: Icon, desc }) => (
                <button
                  key={id}
                  onClick={() => setTheme(id)}
                  className={cx('rounded-2xl border p-5 text-left transition', theme === id ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-500/10' : 'border-ink-100 hover:border-brand-300 dark:border-white/10')}
                >
                  <Icon size={20} className="text-brand-500" />
                  <p className="mt-3 text-sm font-extrabold text-ink-900 dark:text-white">{label}</p>
                  <p className="text-xs text-ink-400">{desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'security' && (
          <div>
            <h2 className="text-lg font-extrabold text-ink-900 dark:text-white">Security</h2>
            <p className="mt-1 text-sm text-ink-400">Keep your account safe.</p>
            <form onSubmit={changePassword} className="mt-7 max-w-md space-y-4">
              <Field label="Current password" type="password" autoComplete="current-password" value={password.currentPassword} onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} required />
              <Field label="New password" type="password" autoComplete="new-password" value={password.newPassword} onChange={(event) => setPassword({ ...password, newPassword: event.target.value })} minLength={8} required hint="At least 8 characters" />
              <Button type="submit" loading={busy}>Update password</Button>
            </form>
            <div className="mt-8 rounded-2xl border border-coral-500/20 bg-coral-500/5 p-5">
              <p className="text-sm font-extrabold text-coral-600 dark:text-coral-400">Danger zone</p>
              <p className="mt-1 text-xs text-ink-500 dark:text-ink-300">Deleting your account removes your posts, comments and connections permanently.</p>
              <Button variant="danger" size="sm" className="mt-4" onClick={() => setDeleteOpen(true)}><Trash2 size={15} /> Delete account</Button>
            </div>
          </div>
        )}
      </div>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete your account?" size="sm">
        <div className="space-y-4 p-6">
          <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-300">This cannot be undone. All of your posts, likes, comments and connections will be permanently removed.</p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Keep account</Button>
            <Button variant="danger" onClick={deleteAccount}>Yes, delete it</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
