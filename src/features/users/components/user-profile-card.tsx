import { Copy, Hash, Mail, Phone, User } from "lucide-react";
import { toast } from "sonner";

import type { AdminUser } from "../types/user";

type Props = {
  user: AdminUser;
};

export function UserProfileCard({ user }: Props) {
  const profile = user.profile;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">
          Profile information
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Contact details on file for this account.
        </p>
      </div>

      <div className="grid gap-3 p-5 sm:grid-cols-2">
        <InfoItem
          icon={<User size={16} />}
          label="Full name"
          value={profile?.name || "Not provided"}
        />
        <InfoItem
          icon={<Mail size={16} />}
          label="Email"
          value={profile?.email || "Not provided"}
          href={profile?.email ? `mailto:${profile.email}` : undefined}
        />
        <InfoItem
          icon={<Phone size={16} />}
          label="Phone"
          value={profile?.phoneNumber || "Not provided"}
          href={
            profile?.phoneNumber ? `tel:${profile.phoneNumber}` : undefined
          }
        />
        <InfoItem
          icon={<Hash size={16} />}
          label="User ID"
          value={user.id}
          copyable
        />
      </div>
    </section>
  );
}

function InfoItem({
  icon,
  label,
  value,
  href,
  copyable,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  copyable?: boolean;
}) {
  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied to clipboard.");
    } catch {
      toast.error("Unable to copy.");
    }
  }

  const content = href ? (
    <a href={href} className="break-all text-sm font-medium text-blue-700 hover:underline">
      {value}
    </a>
  ) : (
    <p className="break-all text-sm font-medium text-slate-800">{value}</p>
  );

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
          {icon}
          {label}
        </div>
        {copyable ? (
          <button
            type="button"
            onClick={() => void copyValue()}
            className="rounded-md p-1 text-slate-400 transition hover:bg-white hover:text-slate-700"
            aria-label={`Copy ${label}`}
          >
            <Copy size={14} />
          </button>
        ) : null}
      </div>
      {content}
    </div>
  );
}
