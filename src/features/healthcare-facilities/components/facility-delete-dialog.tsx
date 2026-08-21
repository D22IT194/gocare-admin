'use client';

import { Loader2, Trash2 } from 'lucide-react';

type Props = {
  facilityName: string;
  open: boolean;
  deleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function FacilityDeleteDialog({
  facilityName,
  open,
  deleting = false,
  onCancel,
  onConfirm,
}: Props) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close delete dialog"
        className="absolute inset-0 bg-slate-900/40"
        onClick={deleting ? undefined : onCancel}
      />

      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <Trash2 size={20} />
        </div>

        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Delete facility
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Delete <span className="font-semibold text-slate-900">{facilityName}</span>?
          Departments and doctor assignments at this facility will also be removed.
          This cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
