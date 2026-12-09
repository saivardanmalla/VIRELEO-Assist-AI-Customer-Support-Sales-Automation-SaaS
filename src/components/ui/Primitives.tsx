import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  X,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAppStore } from '../../stores/useAppStore';

/* ---------------- Button ---------------- */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'teal' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'bg-[#123047] text-white hover:bg-[#19405E] dark:bg-[#0D9AA9] dark:text-[#07131B] dark:hover:bg-[#13B0C0] border border-transparent',
      teal:
        'bg-[#087E8B] text-white hover:bg-[#066873] dark:bg-[#0D9AA9] dark:text-[#07131B] dark:hover:bg-[#13B0C0] border border-transparent',
      secondary:
        'bg-white text-[#2D3741] border border-[#E2E8F0] hover:bg-[#F8FAFC] dark:bg-[#111C27] dark:text-[#EDF2F7] dark:border-[#1E2F40] dark:hover:bg-[#162433]',
      ghost:
        'bg-transparent text-[#64748B] hover:text-[#123047] hover:bg-[#123047]/5 dark:text-[#94A3B8] dark:hover:text-[#EDF2F7] dark:hover:bg-white/5 border border-transparent',
      danger:
        'bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-transparent',
    };

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'h-8 px-3 text-xs gap-1.5',
      md: 'h-10 px-4 text-sm gap-2',
      lg: 'h-11 px-5 text-sm gap-2',
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

/* ---------------- Form Inputs ---------------- */
export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'w-full h-10 px-3 text-sm rounded-md bg-white dark:bg-[#0D1721] text-[#2D3741] dark:text-[#EDF2F7] border border-[#E2E8F0] dark:border-[#1E2F40] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#087E8B] dark:focus:border-[#0D9AA9] focus:outline-none transition-colors',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full p-3 text-sm rounded-md bg-white dark:bg-[#0D1721] text-[#2D3741] dark:text-[#EDF2F7] border border-[#E2E8F0] dark:border-[#1E2F40] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:border-[#087E8B] dark:focus:border-[#0D9AA9] focus:outline-none transition-colors resize-y',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'w-full h-10 px-3 text-sm rounded-md bg-white dark:bg-[#0D1721] text-[#2D3741] dark:text-[#EDF2F7] border border-[#E2E8F0] dark:border-[#1E2F40] focus:border-[#087E8B] dark:focus:border-[#0D9AA9] focus:outline-none transition-colors',
      className
    )}
    {...props}
  />
));
Select.displayName = 'Select';

/* ---------------- Single-Elevation Surface ---------------- */
export function Surface({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] rounded-lg',
        className
      )}
    >
      {children}
    </div>
  );
}

/* ---------------- Semantic Status Text (Zero-Pill, Accessible) ---------------- */
export function StatusText({
  tone,
  label,
  className,
}: {
  tone: 'success' | 'warning' | 'error' | 'neutral' | 'teal';
  label: string;
  className?: string;
}) {
  const styles: Record<typeof tone, string> = {
    success: 'text-[#16A34A] dark:text-[#22C55E]',
    warning: 'text-[#D97706] dark:text-[#F59E0B]',
    error: 'text-[#DC2626] dark:text-[#EF4444]',
    teal: 'text-[#087E8B] dark:text-[#0D9AA9]',
    neutral: 'text-[#64748B] dark:text-[#94A3B8]',
  };

  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap', styles[tone], className)}>
      {tone === 'success' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {tone === 'warning' && <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {tone === 'error' && <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}

/* ---------------- Modal Dialog ---------------- */
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B131B]/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'relative z-10 w-full bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] rounded-lg shadow-xl overflow-hidden',
              maxWidthClass
            )}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
              <div>
                <h2 id="modal-title" className="font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
                  {title}
                </h2>
                {description && (
                  <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">{description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="p-1.5 rounded-md text-[#64748B] hover:text-[#123047] dark:hover:text-white hover:bg-[#F1F6F8] dark:hover:bg-[#162433] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Slide-Over Drawer ---------------- */
interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function Drawer({ open, onClose, title, subtitle, children }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B131B]/45"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-white dark:bg-[#111C27] border-l border-[#E2E8F0] dark:border-[#1E2F40] h-full flex flex-col shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7] truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8] truncate">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="p-1.5 rounded-md text-[#64748B] hover:text-[#123047] dark:hover:text-white hover:bg-[#F1F6F8] dark:hover:bg-[#162433] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Empty & Skeleton States ---------------- */
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-12 px-6 text-center">
      <h3 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">{title}</h3>
      <p className="mt-1.5 text-sm text-[#64748B] dark:text-[#94A3B8] max-w-sm mx-auto">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded bg-[#E2E8F0]/70 dark:bg-[#1E2F40]/70',
        className
      )}
      aria-hidden="true"
    />
  );
}

/* ---------------- Toast Notification Stack ---------------- */
export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[70] flex flex-col gap-2 w-full max-w-sm pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-lg bg-white dark:bg-[#162433] border border-[#E2E8F0] dark:border-[#24384D] shadow-lg"
          >
            <div className="mt-0.5 shrink-0">
              {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />}
              {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-[#DC2626]" />}
              {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-[#D97706]" />}
              {toast.type === 'info' && <Info className="w-4 h-4 text-[#087E8B] dark:text-[#0D9AA9]" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#123047] dark:text-[#EDF2F7]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#94A3B8] hover:text-[#2D3741] dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
