import { Link } from 'react-router-dom';
import { cx } from '../../lib/utils';

export function Brand({ compact = false, className, light = false }: { compact?: boolean; className?: string; light?: boolean }) {
  return (
    <Link to="/feed" className={cx('group flex items-center gap-2.5', className)} aria-label="Verve home">
      <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-coral-500 shadow-glow">
        <span className="absolute -left-2 h-6 w-6 rounded-full border-[3px] border-white/80" />
        <span className="absolute right-1 top-1 h-3 w-3 rounded-full bg-white" />
        <span className="relative h-2 w-2 rounded-full bg-white/90" />
      </span>
      {!compact && (
        <span className={cx('text-xl font-extrabold tracking-tight', light ? 'text-white' : 'text-ink-900 dark:text-white')}>
          verve<span className="text-coral-500">.</span>
        </span>
      )}
    </Link>
  );
}
