import {
  CheckCircle2,
  XCircle,
} from 'lucide-react';

type Props = {
  isActive: boolean;
};

export function EquipmentStatusBadge({
  isActive,
}: Props) {
  if (isActive) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2
          size={14}
        />

        Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
      <XCircle
        size={14}
      />

      Inactive
    </span>
  );
}