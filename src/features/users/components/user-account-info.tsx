import { CalendarDays, Clock3, LogIn } from "lucide-react";

import type { AdminUser } from "../types/user";
import { UserStatusBadge } from "./user-status-badge";

type Props = {
  user: AdminUser;
};

export function UserAccountInfo({ user }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">
          Account activity
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Auth status and recent activity.
        </p>
      </div>

      <div className="grid gap-3 p-5 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Account status
          </p>
          <div className="mt-2">
            <UserStatusBadge status={user.accountStatus} />
          </div>
        </div>

        <Info
          icon={<CalendarDays size={15} />}
          label="Created"
          value={formatDateTime(user.createdAt)}
        />
        <Info
          icon={<LogIn size={15} />}
          label="Last sign-in"
          value={formatDateTime(user.lastSignInAt)}
        />
        <Info
          icon={<Clock3 size={15} />}
          label="Last updated"
          value={formatDateTime(user.updatedAt)}
        />
      </div>
    </section>
  );
}

function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
        {icon}
        {label}
      </p>
      <p className="text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

function formatDateTime(value?: string | null) {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
