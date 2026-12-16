import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { ToastMessage, ToastVariant } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const VARIANT_STYLES: Record<
  ToastVariant,
  { icon: React.ComponentType<{ className?: string }>; color: string; border: string }
> = {
  success: {
    icon: CheckCircle2,
    color: 'var(--accent-text)',
    border: 'var(--accent-border)',
  },
  info: {
    icon: Info,
    color: 'var(--text-secondary)',
    border: 'var(--border-strong)',
  },
  warning: {
    icon: AlertTriangle,
    color: 'var(--warn-text)',
    border: 'var(--warn-border)',
  },
  error: {
    icon: XCircle,
    color: 'var(--danger-text)',
    border: 'var(--danger-border)',
  },
};

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-full sm:max-w-sm sm:items-stretch"
    >
      {toasts.map((toast) => {
        const cfg = VARIANT_STYLES[toast.variant];
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className="surface-pop animate-fade-up pointer-events-auto flex w-full items-start gap-3 rounded-xl px-3.5 py-3"
            style={{ borderColor: cfg.border }}
          >
            <span className="mt-0.5 shrink-0" style={{ color: cfg.color }}>
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-snug font-medium" style={{ color: 'var(--text-primary)' }}>
                {toast.title}
              </p>
              {toast.description && (
                <p
                  className="mt-0.5 text-xs leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {toast.description}
                </p>
              )}
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    onDismiss(toast.id);
                  }}
                  className="mt-1.5 inline-flex items-center text-xs font-semibold underline-offset-2 hover:underline"
                  style={{ color: 'var(--accent-text)' }}
                >
                  {toast.actionLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="btn-ghost -mt-0.5 -mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
              aria-label="Fechar notificação"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
