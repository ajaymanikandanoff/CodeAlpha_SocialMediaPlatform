import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <div className="surface-card flex flex-col items-center px-6 py-16 text-center">
      <div className="relative mb-5">
        <div className="absolute inset-0 rounded-3xl bg-brand-500/20 blur-2xl" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500 to-coral-500 text-white shadow-glow">
          <Icon size={28} />
        </div>
      </div>
      <h3 className="text-lg font-extrabold text-ink-900 dark:text-white">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-500 dark:text-ink-400">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
