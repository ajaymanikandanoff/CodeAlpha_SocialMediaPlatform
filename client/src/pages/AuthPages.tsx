import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, AtSign, Eye, EyeOff, Lock, Mail, Sparkles, UserRound } from 'lucide-react';
import { Brand } from '../components/layout/Brand';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api';

function AuthShell({ children, title, subtitle, footer }: {
  children: ReactNode; title: string; subtitle: string; footer: ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--page)]">
      <div className="absolute inset-0 gradient-mesh opacity-70" />
      <div className="absolute -left-32 top-1/4 h-80 w-80 rounded-full bg-brand-500/15 blur-[110px]" />
      <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-coral-500/15 blur-[110px]" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center gap-16 px-6 py-12">
        <div className="hidden flex-1 lg:block">
          <Brand className="mb-12" />
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-4 py-2 text-xs font-bold text-brand-600 dark:text-brand-300">
              <Sparkles size={14} /> Your people are here
            </span>
            <h1 className="mt-7 font-display text-[54px] font-extrabold leading-[1.08] tracking-tight text-ink-900 dark:text-white">
              Good company,<br /><span className="text-gradient">great ideas.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ink-500 dark:text-ink-300">
              Join a community where conversations feel human and every share means something.
            </p>
            <div className="mt-10 flex items-center gap-3">
              <div className="flex -space-x-3">
                {['A', 'M', 'T', 'I'].map((letter, index) => (
                  <span key={letter} className={`flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-[var(--page)] text-xs font-extrabold text-white ${['bg-brand-500', 'bg-coral-500', 'bg-violet-500', 'bg-emerald-500'][index]}`}>{letter}</span>
                ))}
              </div>
              <p className="text-xs font-semibold text-ink-500 dark:text-ink-300">Thousands of creators are already here</p>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[440px] rounded-[32px] border border-ink-200/70 bg-white/90 p-7 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-ink-900/80 sm:p-9"
        >
          <div className="mb-8 lg:hidden"><Brand /></div>
          <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 dark:text-white">{title}</h2>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 text-center text-sm font-medium text-ink-500 dark:text-ink-300">{footer}</div>
        </motion.div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.email.includes('@')) nextErrors.email = 'Enter a valid email';
    if (!form.password) nextErrors.password = 'Enter your password';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      await login(form.email, form.password);
      success('Welcome back!');
      navigate('/feed');
    } catch (err) {
      error(err instanceof ApiError ? err.message : 'Could not sign in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to pick up where you left off."
      footer={<>New to Verve? <Link to="/register" className="font-bold text-brand-600 hover:underline dark:text-brand-300">Create an account</Link></>}
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Email address" type="email" autoComplete="email" placeholder="you@example.com" icon={<Mail size={16} />}
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <div className="relative">
          <Field label="Password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Your password" icon={<Lock size={16} />}
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-[38px] text-ink-400 hover:text-ink-700" aria-label={showPassword ? 'Hide password' : 'Show password'}>
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={busy}>Sign in <ArrowRight size={17} /></Button>
      </form>
      <div className="mt-6 rounded-2xl bg-brand-50/70 p-4 dark:bg-brand-500/10">
        <p className="text-xs font-bold text-brand-700 dark:text-brand-200">Tip</p>
        <p className="mt-1 text-xs leading-relaxed text-brand-700/70 dark:text-brand-200/70">Your session is protected with JWT authentication. Passwords are hashed with bcrypt and never stored in plain text.</p>
      </div>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (form.fullName.trim().length < 2) nextErrors.fullName = 'Tell us your name';
    if (!/^[a-zA-Z0-9._]{3,30}$/.test(form.username)) nextErrors.username = '3–30 letters, numbers, dots or underscores';
    if (!form.email.includes('@')) nextErrors.email = 'Enter a valid email';
    if (form.password.length < 8) nextErrors.password = 'At least 8 characters';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      await register(form);
      success('Your Verve account is ready!');
      navigate('/feed');
    } catch (err) {
      if (err instanceof ApiError && err.details.length) {
        setErrors(Object.fromEntries(err.details.map((detail) => [detail.field, detail.message])));
      }
      error(err instanceof ApiError ? err.message : 'Could not create account');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your space"
      subtitle="A few details and you're part of the conversation."
      footer={<>Already have an account? <Link to="/login" className="font-bold text-brand-600 hover:underline dark:text-brand-300">Sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Full name" placeholder="Ada Lovelace" autoComplete="name" icon={<UserRound size={16} />}
          value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} error={errors.fullName} />
        <Field label="Username" placeholder="ada" autoComplete="username" icon={<AtSign size={16} />}
          value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })} error={errors.username} />
        <Field label="Email address" type="email" placeholder="you@example.com" autoComplete="email" icon={<Mail size={16} />}
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <div className="relative">
          <Field label="Password" type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters" autoComplete="new-password" icon={<Lock size={16} />}
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-[38px] text-ink-400 hover:text-ink-700" aria-label={showPassword ? 'Hide password' : 'Show password'}>
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={busy}>Create account <ArrowRight size={17} /></Button>
        <p className="text-center text-[11px] leading-relaxed text-ink-400">
          By joining, you agree to keep Verve kind, respectful and worth coming back to.
        </p>
      </form>
    </AuthShell>
  );
}
