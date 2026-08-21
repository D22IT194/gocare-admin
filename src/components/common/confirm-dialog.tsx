'use client';

import { AlertTriangle, Info, Loader2, Trash2 } from 'lucide-react';

import { createPortal } from 'react-dom';

export type DialogVariant = 'danger' | 'warning' | 'info';

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: DialogVariant;
  loading?: boolean;
  showCancel?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

const VARIANT = {
  danger: {
    iconWrap: 'bg-red-50 text-red-600',
    button: 'bg-red-600 hover:bg-red-700 text-white',
    Icon: Trash2,
  },
  warning: {
    iconWrap: 'bg-amber-50 text-amber-600',
    button: 'bg-slate-900 hover:bg-slate-800 text-white',
    Icon: AlertTriangle,
  },
  info: {
    iconWrap: 'bg-blue-50 text-blue-600',
    button: 'bg-slate-900 hover:bg-slate-800 text-white',
    Icon: Info,
  },
} as const;

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  showCancel = true,
  onCancel,
  onConfirm,
}: Props) {
  if (!open || typeof document === 'undefined') {
    return null;
  }

  const style = VARIANT[variant];
  const Icon = style.Icon;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-slate-900/40"
        onClick={loading ? undefined : onCancel}
      />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${style.iconWrap}`}
        >
          <Icon size={20} />
        </div>

        <h2
          id="confirm-dialog-title"
          className="mt-4 text-lg font-bold text-slate-900"
        >
          {title}
        </h2>

        <p
          id="confirm-dialog-description"
          className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600"
        >
          {description}
        </p>

        <div className="mt-6 flex justify-end gap-2">
          {showCancel && (
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {cancelLabel}
            </button>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold disabled:opacity-50 ${style.button}`}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
