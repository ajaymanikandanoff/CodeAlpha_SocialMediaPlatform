import type { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/utils';

type BaseProps = {
  label: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
};

export function Field({
  label,
  error,
  hint,
  icon,
  className,
  id,
  ...props
}: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-xs font-bold text-ink-700 dark:text-ink-200">
        {label}
      </label>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400">{icon}</span>}
        <input
          {...props}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={cx('input-field', icon && 'pl-11', error && 'border-coral-500 focus:border-coral-500 focus:ring-coral-500/10', className)}
        />
      </div>
      {error && <p id={`${inputId}-error`} className="text-xs font-semibold text-coral-500">{error}</p>}
      {!error && hint && <p className="text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

export function TextAreaField({
  label,
  error,
  hint,
  className,
  id,
  ...props
}: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-xs font-bold text-ink-700 dark:text-ink-200">{label}</label>
      <textarea
        {...props}
        id={inputId}
        aria-invalid={Boolean(error)}
        className={cx('input-field min-h-[110px] resize-none', error && 'border-coral-500', className)}
      />
      {error && <p className="text-xs font-semibold text-coral-500">{error}</p>}
      {!error && hint && <p className="text-xs text-ink-400">{hint}</p>}
    </div>
  );
}
