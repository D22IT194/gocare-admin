"use client";

import {
  use,
  useEffect,
  useState,
} from "react";

import { AdminPageSkeleton } from "@/components/common/skeleton";

import {
  ArrowLeft,
  Edit,
  ExternalLink,
  MapPin,
  Phone,
  Star,
  Trash2,
} from "lucide-react";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

import { useDialog } from "@/components/providers/dialog-provider";
import {
  deleteEmergency,
  getEmergencyContact,
} from "@/features/emergency/services/emergency-service";

import type {
  EmergencyContact,
} from "@/features/emergency/types/emergency";

type Props = {
  params: Promise<{
    emergencyId: string;
  }>;
};

export default function EmergencyViewPage({
  params,
}: Props) {
  // ============================================================
  // PARAMS
  // ============================================================

  const {
    emergencyId,
  } = use(params);

  const router = useRouter();
  const { confirm } = useDialog();

  // ============================================================
  // STATE
  // ============================================================

  const [
    emergency,
    setEmergency,
  ] = useState<EmergencyContact | null>(
    null,
  );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  // ============================================================
  // LOAD EMERGENCY
  // ============================================================

  useEffect(() => {
    let mounted = true;

    async function loadEmergency() {
      if (!emergencyId) {
        if (mounted) {
          setError(
            "Emergency contact ID is missing.",
          );

          setLoading(false);
        }

        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response =
          await getEmergencyContact(
            emergencyId,
          );

        if (!mounted) {
          return;
        }

        setEmergency(response);
      } catch (error) {
        console.error(
          "Failed to load emergency contact:",
          error,
        );

        if (!mounted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load emergency contact.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadEmergency();

    return () => {
      mounted = false;
    };
  }, [emergencyId]);

  async function handleDelete() {
    if (!emergency) {
      return;
    }

    const confirmed = await confirm({
      title: "Delete emergency contact",
      description: `Delete "${emergency.name}"? This cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      await deleteEmergency(emergency.id);
      toast.success("Emergency contact deleted.");
      router.push("/emergency");
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete emergency contact.",
      );
    }
  }

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return <AdminPageSkeleton variant="detail" />;
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">

          <Link
            href="/emergency"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />

            Back to emergency contacts
          </Link>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h1 className="text-lg font-semibold text-red-800">
              Unable to load emergency contact
            </h1>

            <p className="mt-2 text-sm text-red-700">
              {error}
            </p>
          </div>

        </div>
      </div>
    );
  }

  // ============================================================
  // NOT FOUND
  // ============================================================

  if (!emergency) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">

          <Link
            href="/emergency"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />

            Back to emergency contacts
          </Link>

          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl">
              🚨
            </div>

            <h1 className="mt-4 text-lg font-semibold text-slate-900">
              Emergency contact not found
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              The emergency contact may have been deleted or
              does not exist.
            </p>

          </div>

        </div>
      </div>
    );
  }

  // ============================================================
  // VIEW
  // ============================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-5xl">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

          <div>

            <Link
              href="/emergency"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft
                size={16}
              />

              Back to emergency contacts
            </Link>

            <div className="flex items-center gap-3">

              {/* ICON / IMAGE */}

              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-red-50 text-2xl">

                {emergency.imageUrl ? (
                  <img
                    src={
                      emergency.imageUrl
                    }
                    alt={
                      emergency.name
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  emergency.icon ||
                  "🚨"
                )}

              </div>

              {/* NAME */}

              <div>

                <h1 className="text-2xl font-bold text-slate-900">
                  {
                    emergency.name
                  }
                </h1>

                {emergency.categoryName && (
                  <p className="mt-1 text-sm text-slate-500">
                    {
                      emergency.categoryName
                    }
                  </p>
                )}

              </div>

            </div>

          </div>

          {/* EDIT */}

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/emergency/${emergency.id}/edit`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Edit size={16} />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => void handleDelete()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>

        </div>

        {/* ================================================== */}
        {/* STATUS */}
        {/* ================================================== */}

        <div className="mb-6 flex flex-wrap gap-2">

          <span
            className={
              emergency.isActive
                ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                : "rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700"
            }
          >
            {emergency.isActive
              ? "Active"
              : "Inactive"}
          </span>

          {emergency.available24x7 && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              Available 24×7
            </span>
          )}

          {emergency.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">

              <Star
                size={12}
              />

              Featured

            </span>
          )}

        </div>

        {/* ================================================== */}
        {/* MAIN INFORMATION */}
        {/* ================================================== */}

        <div className="grid gap-6 lg:grid-cols-3">

          {/* ================================================== */}
          {/* CONTACT INFORMATION */}
          {/* ================================================== */}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">

            <h2 className="text-lg font-semibold text-slate-900">
              Contact information
            </h2>

            <div className="mt-5 space-y-5">

              {/* PHONE */}

              <div className="flex items-start gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                  <Phone
                    size={18}
                    className="text-emerald-600"
                  />
                </div>

                <div>

                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Phone number
                  </p>

                  <p className="mt-1 text-base font-semibold text-slate-900">
                    {
                      emergency.phoneNumber
                    }
                  </p>

                </div>

              </div>

              {/* ALTERNATE PHONE */}

              {emergency.alternatePhoneNumber && (
                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                    <Phone
                      size={18}
                      className="text-slate-600"
                    />
                  </div>

                  <div>

                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Alternate phone
                    </p>

                    <p className="mt-1 text-base font-semibold text-slate-900">
                      {
                        emergency.alternatePhoneNumber
                      }
                    </p>

                  </div>

                </div>
              )}

              {/* ADDRESS */}

              {emergency.address && (
                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                    <MapPin
                      size={18}
                      className="text-blue-600"
                    />
                  </div>

                  <div>

                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Address
                    </p>

                    <p className="mt-1 text-sm leading-6 text-slate-700">
                      {
                        emergency.address
                      }
                    </p>

                  </div>

                </div>
              )}

              {/* WEBSITE */}

              {emergency.websiteUrl && (
                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50">
                    <ExternalLink
                      size={18}
                      className="text-purple-600"
                    />
                  </div>

                  <div>

                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Website
                    </p>

                    <a
                      href={
                        emergency.websiteUrl
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block break-all text-sm font-medium text-blue-600 hover:underline"
                    >
                      {
                        emergency.websiteUrl
                      }
                    </a>

                  </div>

                </div>
              )}

            </div>

          </div>

          {/* ================================================== */}
          {/* DETAILS */}
          {/* ================================================== */}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-semibold text-slate-900">
              Details
            </h2>

            <div className="mt-5 space-y-4">

              {/* CATEGORY */}

              <div>

                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Category
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {
                    emergency.categoryName ??
                    "—"
                  }
                </p>

              </div>

              {/* PRIORITY */}

              <div>

                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Priority
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {
                    emergency.priority ??
                    0
                  }
                </p>

              </div>

              {/* AVAILABILITY */}

              <div>

                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Availability
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {emergency.available24x7
                    ? "24×7"
                    : "Limited availability"}
                </p>

              </div>

              {/* STATUS */}

              <div>

                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Status
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {emergency.isActive
                    ? "Active"
                    : "Inactive"}
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* ================================================== */}
        {/* DESCRIPTION */}
        {/* ================================================== */}

        {emergency.description && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-semibold text-slate-900">
              Description
            </h2>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {
                emergency.description
              }
            </p>

          </div>
        )}

      </div>

    </div>
  );
}