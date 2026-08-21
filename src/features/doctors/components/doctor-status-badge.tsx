import type { ReactNode } from 'react';

type Props = {
  active: boolean;
};

export function DoctorStatusBadge({
  active,
}: Props) {
  return (
    <span
      className={
        active
          ? 'inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700'
          : 'inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600'
      }
    >
      <span
        className={
          active
            ? 'mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500'
            : 'mr-1.5 h-1.5 w-1.5 rounded-full bg-slate-400'
        }
      />

      {active
        ? 'Active'
        : 'Inactive'}
    </span>
  );
}