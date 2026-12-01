import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, ImagePlus, Save } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { User } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Field, TextAreaField } from '../components/ui/Field';

export function EditProfilePage() {
  const { user, setUser } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ fullName: '', username: '', bio: '', location: '', website: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'avatar' | 'cover' | null>(null);

  useEffect(() => {
    if (user) setForm({
      fullName: user.fullName,
      username: user.username,
      bio: user.bio || '',
      location: user.location || '',
      website: user.website || '',
    });
  }, [user]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const data = await api.put<{ user: User }>('/users/me', form);
      setUser(data.user);
      success('Profile updated');
      navigate(`/profile/${data.user.username}`);
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (kind: 'avatar' | 'cover', file: File) => {
    setUploading(kind);
    try {
      const body = new FormData();
      body.append(kind, file);
      const data = await api.post<{ user: User }>(`/users/me/${kind}`, body);
      setUser(data.user);
      success(kind === 'avatar' ? 'Profile picture updated' : 'Cover photo updated');
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Upload failed');
    } finally {
      setUploading(null);
    }
  };

  return (
    <div className="space-y-5">
      <Link to={`/profile/${user?.username || ''}`} className="inline-flex items-center gap-2 text-sm font-bold text-ink-500 hover:text-brand-600">
        <ArrowLeft size={17} /> Back to profile
      </Link>

      <form onSubmit={save} className="surface-card overflow-hidden">
        <div className="relative h-40 bg-gradient-to-br from-brand-600 via-violet-500 to-coral-500">
          <div className="grid-pattern absolute inset-0 opacity-20" />
          {user?.coverUrl && <img src={user.coverUrl} alt="Cover" className="h-full w-full object-cover" />}
          <button
            type="button"
            onClick={() => coverRef.current?.click()}
            disabled={uploading === 'cover'}
            className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-2xl bg-ink-950/45 px-3 py-2 text-xs font-bold text-white backdrop-blur transition hover:bg-ink-950/65"
          >
            <ImagePlus size={15} /> {uploading === 'cover' ? 'Uploading...' : 'Change cover'}
          </button>
          <input ref={coverRef} type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadImage('cover', file); event.target.value = ''; }} />
          <div className="absolute -bottom-10 left-6 rounded-full border-4 border-white dark:border-ink-900">
            <Avatar user={user} size="2xl" />
          </div>
          <button
            type="button"
            onClick={() => avatarRef.current?.click()}
            disabled={uploading === 'avatar'}
            className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-ink-950/45 text-white shadow-lg backdrop-blur transition hover:bg-ink-950/65"
            aria-label="Change profile picture"
          >
            <Camera size={16} />
          </button>
          <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadImage('avatar', file); event.target.value = ''; }} />
        </div>

        <div className="space-y-5 p-6 pt-14 sm:p-8 sm:pt-14">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
            <Field label="Username" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value.toLowerCase().replace(/[^a-z0-9._]/g, '') })} hint="verve.app/your-username" />
          </div>
          <TextAreaField label="Bio" value={form.bio} maxLength={280} onChange={(event) => setForm({ ...form, bio: event.target.value })} hint={`${form.bio.length}/280 characters`} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Location" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="City, country" />
            <Field label="Website" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} placeholder="your.site" />
          </div>
          <div className="flex justify-end gap-3 border-t border-ink-100 pt-5 dark:border-white/[0.07]">
            <Link to={`/profile/${user?.username || ''}`}><Button type="button" variant="ghost">Cancel</Button></Link>
            <Button type="submit" loading={saving}><Save size={16} /> Save changes</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
