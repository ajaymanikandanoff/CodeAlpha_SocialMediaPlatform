import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { cx } from '../lib/utils';

type ToastKind = 'success' | 'error' | 'info';
type Toast = { id: number; message: string; kind: ToastKind };
type ToastContextValue = {
  toast: (message: string, kind?: ToastKind) => void;
  success: (message: string) => void;
  error: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = nextId++;
    setToasts((current) => [...current.slice(-3), { id, message, kind }]);
    window.setTimeout(() => remove(id), 4200);
  }, [remove]);

  const value = useMemo(() => ({
    toast,
    success: (message: string) => toast(message, 'success'),
    error: (message: string) => toast(message, 'error'),
  }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-24 right-4 z-[100] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2 sm:bottom-6">
        <AnimatePresence>
          {toasts.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-white/10 bg-ink-950/95 px-4 py-3 text-sm font-semibold text-white shadow-2xl backdrop-blur"
            >
              {item.kind === 'success' && <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" />}
              {item.kind === 'error' && <AlertCircle size={18} className="mt-0.5 shrink-0 text-coral-400" />}
              {item.kind === 'info' && <Info size={18} className="mt-0.5 shrink-0 text-brand-300" />}
              <span className="flex-1 leading-snug">{item.message}</span>
              <button onClick={() => remove(item.id)} aria-label="Dismiss notification" className={cx('text-white/50 hover:text-white')}>
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
