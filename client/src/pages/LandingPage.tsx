import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, AtSign, Bookmark, Compass, Heart, MessageCircle, Sparkles, Users,
} from 'lucide-react';
import { Brand } from '../components/layout/Brand';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';

const mockPeople = [
  { fullName: 'Maya Chen', username: 'mayac', avatarUrl: '' },
  { fullName: 'Theo Park', username: 'theop', avatarUrl: '' },
  { fullName: 'Iris Novak', username: 'irisn', avatarUrl: '' },
];

export function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-950 text-white">
      <div className="gradient-mesh absolute inset-0" />
      <div className="grid-pattern absolute inset-0 opacity-40" />
      <div className="absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-brand-600/20 blur-[120px]" />
      <div className="absolute -right-32 top-10 h-96 w-96 rounded-full bg-coral-500/15 blur-[120px]" />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-7">
        <div className="[&_a]:text-white"><Brand light /></div>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="rounded-2xl border border-white/10 bg-white/5 p-2.5 text-white/70 transition hover:bg-white/10" aria-label="Toggle color theme">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link to="/login" className="rounded-2xl px-4 py-2.5 text-sm font-bold text-white/80 transition hover:text-white">Sign in</Link>
          <Link to="/register" className="btn-primary !px-5 !py-2.5 !text-xs">Join Verve <ArrowRight size={15} /></Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-6 pb-24 pt-10 lg:pt-16">
        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-4 py-2 text-xs font-bold text-brand-200">
              <Sparkles size={14} /> A new kind of social space
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
              className="mt-7 font-display text-5xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-[74px]"
            >
              Where ideas<br />
              <span className="text-gradient">find their people.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-white/55 sm:text-lg"
            >
              Verve is a thoughtfully designed community for creators, builders and curious minds. Share what matters, discover what moves you, and build real connections.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }} className="mt-9 flex flex-wrap items-center gap-4">
              <Link to="/register" className="btn-primary !px-7 !py-4 !text-sm">
                Start your journey <ArrowRight size={17} />
              </Link>
              <Link to="/login" className="inline-flex items-center gap-2 rounded-2xl border border-white/15 px-6 py-4 text-sm font-bold text-white/85 transition hover:bg-white/5">
                Explore the community
              </Link>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mt-12 flex flex-wrap items-center gap-8">
              {[
                { value: '12k+', label: 'creators' },
                { value: '48k', label: 'conversations' },
                { value: '99%', label: 'good vibes' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-extrabold">{stat.value}</p>
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/40">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 40, rotate: 2 }} animate={{ opacity: 1, x: 0, rotate: 0 }} transition={{ duration: 0.7 }}
            className="relative mx-auto w-full max-w-[480px]"
          >
            <div className="absolute -inset-6 rounded-[48px] bg-gradient-to-br from-brand-500/20 via-transparent to-coral-500/20 blur-3xl" />
            <div className="relative rounded-[32px] border border-white/10 bg-white/[0.06] p-4 shadow-2xl backdrop-blur-2xl">
              <div className="mb-4 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-coral-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40">Live feed</p>
              </div>

              <div className="rounded-3xl bg-white p-5 text-ink-900 shadow-xl dark:bg-ink-900 dark:text-white">
                <div className="flex items-center gap-3">
                  <Avatar user={mockPeople[0]} size="md" />
                  <div className="flex-1">
                    <p className="text-sm font-extrabold">Maya Chen <span className="ml-1 text-[10px] font-bold text-brand-500">✦</span></p>
                    <p className="text-[11px] text-ink-400">@mayac · 2m</p>
                  </div>
                  <button className="rounded-full bg-brand-50 px-3 py-1.5 text-[10px] font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">Following</button>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-600 dark:text-ink-200">
                  Shipped something tiny today that makes my mornings 10% lighter. Small things compound. ✨ #buildinpublic
                </p>
                <div className="relative mt-4 h-44 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 via-violet-500 to-coral-500">
                  <div className="absolute inset-0 grid-pattern opacity-30" />
                  <div className="absolute bottom-5 left-5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">理念的火花</div>
                  <div className="absolute right-5 top-5 h-20 w-20 rounded-full border-4 border-white/40" />
                </div>
                <div className="mt-4 flex items-center gap-5 text-ink-400">
                  <span className="flex items-center gap-1.5 text-xs font-bold"><Heart size={16} className="text-coral-500" /> 248</span>
                  <span className="flex items-center gap-1.5 text-xs font-bold"><MessageCircle size={16} /> 32</span>
                  <span className="flex items-center gap-1.5 text-xs font-bold"><Bookmark size={16} /> 41</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-3xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <div className="flex -space-x-2">
                  {mockPeople.map((person) => <Avatar key={person.username} user={person} size="sm" className="ring-2 ring-ink-900" />)}
                </div>
                <p className="text-xs font-semibold text-white/60">Your circle is growing</p>
                <Users size={16} className="text-brand-300" />
              </div>
            </div>
            <div className="absolute -bottom-6 -left-8 hidden items-center gap-2 rounded-2xl border border-white/10 bg-ink-900/90 px-4 py-3 shadow-2xl backdrop-blur sm:flex">
              <Compass size={16} className="text-coral-400" />
              <span className="text-xs font-bold text-white">Discover your next favorite person</span>
            </div>
            <div className="absolute -right-4 top-16 hidden items-center gap-2 rounded-2xl border border-white/10 bg-ink-900/90 px-4 py-3 shadow-2xl backdrop-blur sm:flex">
              <AtSign size={15} className="text-brand-300" />
              <span className="text-xs font-bold text-white">Real conversations</span>
            </div>
          </motion.div>
        </div>

        <div className="mt-24 grid gap-4 sm:grid-cols-3">
          {[
            { icon: Compass, title: 'Discover with intention', body: 'An explore feed built around ideas, not outrage.' },
            { icon: Users, title: 'Real connections', body: 'Follow people, build circles, and keep the conversation going.' },
            { icon: Sparkles, title: 'Made to feel good', body: 'Thoughtful details, smooth motion, and zero clutter.' },
          ].map((feature) => (
            <div key={feature.title} className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur">
              <feature.icon size={22} className="text-coral-400" />
              <h3 className="mt-4 text-base font-extrabold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/50">{feature.body}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
