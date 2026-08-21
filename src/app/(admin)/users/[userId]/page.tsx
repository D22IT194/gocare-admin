"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Copy,
  HeartPulse,
  Mail,
  Phone,
  RefreshCw,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useParams } from "next/navigation";
import { toast } from "sonner";

import { UserAccountActions } from "@/features/users/components/user-account-actions";
import { UserAccountInfo } from "@/features/users/components/user-account-info";
import { UserAvatar } from "@/features/users/components/user-avatar";
import { UserEmergencyContacts } from "@/features/users/components/user-emergency-contacts";
import { UserHealthInfo } from "@/features/users/components/user-health-info";
import { UserProfileCard } from "@/features/users/components/user-profile-card";
import { UserStatusBadge } from "@/features/users/components/user-status-badge";
import { useUser } from "@/features/users/hooks/use-user";

export default function UserDetailPage() {
  const params = useParams<{ userId: string }>();
  const userId = params.userId;
  const { user, emergencyContacts, loading, error, refresh, setUser } =
    useUser(userId);

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-40 rounded-lg bg-slate-100" />
            <div className="h-40 rounded-2xl border border-slate-200 bg-white" />
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="h-28 rounded-2xl bg-slate-100" />
              <div className="h-28 rounded-2xl bg-slate-100" />
              <div className="h-28 rounded-2xl bg-slate-100" />
            </div>
            <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/users"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to Users
          </Link>
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-sm font-medium text-red-700">
              {error || "User not found."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const name = user.profile?.name || "Unnamed User";
  const email = user.profile?.email;
  const phone = user.profile?.phoneNumber;
  const bloodGroup = user.healthInformation?.bloodGroup;

  async function copyId() {
    try {
      await navigator.clipboard.writeText(user.id);
      toast.success("User ID copied.");
    } catch {
      toast.error("Unable to copy user ID.");
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/users"
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            <ArrowLeft size={17} />
            Back to Users
          </Link>

          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-blue-50 via-white to-slate-50 p-5 sm:p-7">
            <div className="flex flex-col gap-6 md:flex-row md:items-start">
              <UserAvatar
                name={user.profile?.name}
                photoUrl={user.profile?.photoUrl}
                size="lg"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    {name}
                  </h1>
                  <UserStatusBadge status={user.accountStatus} />
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  GoCare app user
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {email ? (
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-200 hover:text-blue-700"
                    >
                      <Mail size={13} />
                      {email}
                    </a>
                  ) : null}
                  {phone ? (
                    <a
                      href={`tel:${phone}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-200 hover:text-blue-700"
                    >
                      <Phone size={13} />
                      {phone}
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => void copyId()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 font-mono text-[11px] text-slate-500 hover:text-slate-800"
                  >
                    <Copy size={12} />
                    {user.id}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <QuickStat
            icon={<Users size={16} />}
            label="Emergency contacts"
            value={String(emergencyContacts.length)}
            tone="blue"
          />
          <QuickStat
            icon={<HeartPulse size={16} />}
            label="Blood group"
            value={bloodGroup || "Not set"}
            tone="red"
          />
          <QuickStat
            icon={<ShieldAlert size={16} />}
            label="Access"
            value={
              user.accountStatus === "disabled"
                ? "Blocked"
                : user.accountStatus === "active"
                  ? "Can sign in"
                  : "Unknown"
            }
            tone={user.accountStatus === "disabled" ? "red" : "green"}
          />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <UserProfileCard user={user} />
          <UserAccountInfo user={user} />
        </div>

        <div className="mt-6">
          <UserHealthInfo user={user} />
        </div>

        <div className="mt-6">
          <UserEmergencyContacts contacts={emergencyContacts} />
        </div>

        <div className="mt-6">
          <UserAccountActions
            userId={user.id}
            accountStatus={user.accountStatus ?? "unknown"}
            onStatusChanged={(status) => {
              setUser((current) =>
                current ? { ...current, accountStatus: status } : current,
              );
            }}
          />
        </div>
      </div>
    </div>
  );
}

function QuickStat({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "blue" | "red" | "green";
}) {
  const toneClass = {
    blue: "bg-blue-50 text-blue-600",
    red: "bg-red-50 text-red-600",
    green: "bg-emerald-50 text-emerald-600",
  }[tone];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div
        className={`mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg ${toneClass}`}
      >
        {icon}
      </div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}
