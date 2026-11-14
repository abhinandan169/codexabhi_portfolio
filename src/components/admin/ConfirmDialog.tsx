import React, { useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDangerous?: boolean;
  loading?: boolean;
  onConfirm: () => Promise<void> | void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isDangerous = true,
  loading = false,
  onConfirm,
  onCancel,
}) => {
  const [submitting, setSubmitting] = useState(false);
  if (!isOpen) return null;

  const isBusy = loading || submitting;

  const handleConfirmClick = async () => {
    if (isBusy) return;
    setSubmitting(true);
    try {
      await onConfirm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        data-testid="confirm-dialog"
        role="dialog"
        aria-modal="true"
        className="card-soft max-w-md w-full bg-white dark:bg-[#141416] border border-[var(--border)] p-6 shadow-2xl animate-in zoom-in-95 duration-150 relative"
      >
        <button
          type="button"
          disabled={isBusy}
          onClick={onCancel}
          data-testid="confirm-dialog-close"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)] transition-colors disabled:opacity-50"
        >
          <X size={16} />
        </button>

        <div className="flex items-start gap-4 mb-4">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isDangerous
                ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                : 'bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'
            }`}
          >
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-[var(--text)] mb-1">{title}</h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[var(--border-soft)]">
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            data-testid="confirm-dialog-cancel"
            className="btn-secondary text-xs !py-2 !px-4 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleConfirmClick()}
            data-testid="confirm-dialog-submit"
            className={`text-xs font-semibold px-4 py-2 rounded-full text-white transition-all shadow-sm inline-flex items-center gap-1.5 disabled:opacity-60 ${
              isDangerous
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
            }`}
          >
            {isBusy && <Loader2 size={13} className="animate-spin" />}
            <span>{isBusy ? 'Processing...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
