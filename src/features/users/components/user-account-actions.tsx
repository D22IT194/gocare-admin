"use client";

import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import { useDialog } from "@/components/providers/dialog-provider";
import { useUserStatus } from "../hooks/use-user-status";

type Props = {
  userId: string;
  accountStatus: "active" | "disabled" | "unknown";
  onStatusChanged?: (status: "active" | "disabled") => void;
};

export function UserAccountActions({
  userId,
  accountStatus,
  onStatusChanged,
}: Props) {
  const { updating, error, updateStatus } = useUserStatus();
  const { confirm } = useDialog();
  const isDisabled = accountStatus === "disabled";
  const isUnknown = accountStatus === "unknown";

  async function handleToggle() {
    const confirmed = await confirm({
      title: isDisabled ? "Enable user account?" : "Disable user account?",
      description: isDisabled
        ? "This user will be able to sign in to GoCare again."
        : "This user will no longer be able to sign in to GoCare until the account is enabled again.",
      confirmLabel: isDisabled ? "Enable account" : "Disable account",
      variant: isDisabled ? "info" : "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      const result = await updateStatus({
        userId,
        disabled: !isDisabled,
      });
      onStatusChanged?.(result.accountStatus);
    } catch {
      // useUserStatus already stores the error.
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">
          Account access
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Enable or disable Firebase sign-in for this user.
        </p>
      </div>

      <div className="p-5">
        {error ? (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {isUnknown ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            Firebase Authentication status could not be determined for this
            user.
          </div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                {isDisabled ? (
                  <Ban size={18} className="text-red-600" />
                ) : (
                  <CheckCircle2 size={18} className="text-green-600" />
                )}
                <p className="font-medium text-slate-900">
                  {isDisabled ? "Account is disabled" : "Account is active"}
                </p>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {isDisabled
                  ? "This user cannot sign in to GoCare."
                  : "This user can currently sign in to GoCare."}
              </p>
            </div>

            <button
              type="button"
              disabled={updating}
              onClick={() => void handleToggle()}
              className={
                isDisabled
                  ? "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  : "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              }
            >
              {updating ? <Loader2 size={16} className="animate-spin" /> : null}
              {isDisabled ? "Enable account" : "Disable account"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
