type Props = {
  active: boolean;
};

export function EmergencyStatusBadge({
  active,
}: Props) {
  return (
    <span
      className={
        active
          ? "inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
          : "inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700"
      }
    >
      {active
        ? "Active"
        : "Inactive"}
    </span>
  );
}