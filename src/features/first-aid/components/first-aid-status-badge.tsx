type Props = {
  active: boolean;
};

export function FirstAidStatusBadge({
  active,
}: Props) {
  return (
    <span
      className={
        active
          ? "inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
          : "inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600"
      }
    >
      {active
        ? "Active"
        : "Inactive"}
    </span>
  );
}