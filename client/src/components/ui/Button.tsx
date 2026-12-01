import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cx } from '../../lib/utils';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'soft' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  className,
  children,
  disabled,
  ...props
}: Props) {
  const variants = {
    primary: 'btn-primary',
    ghost: 'btn-ghost',
    soft: 'inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-50 px-4 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25',
    danger: 'inline-flex items-center justify-center gap-2 rounded-2xl bg-coral-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-coral-600',
  };
  const sizes = {
    sm: '!px-3 !py-2 !text-xs',
    md: '',
    lg: '!px-6 !py-3.5 !text-base',
  };
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cx(variants[variant], sizes[size], className)}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}
