import type {
  UserAccountStatus,
} from '../types/user';

type Props = {
  status?: UserAccountStatus;
};

export function UserStatusBadge({
  status = 'unknown',
}: Props) {
  const config = {
    active: {
      label: 'Active',
      className:
        'border-green-200 bg-green-50 text-green-700',
    },

    disabled: {
      label: 'Disabled',
      className:
        'border-red-200 bg-red-50 text-red-700',
    },

    unknown: {
      label: 'Unknown',
      className:
        'border-slate-200 bg-slate-50 text-slate-600',
    },
  };

  const current =
    config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${current.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {current.label}
    </span>
  );
}