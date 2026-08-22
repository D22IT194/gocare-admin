"use client";

import {
  ArrowLeft,
  ExternalLink,
  Eye,
  ListChecks,
  Pencil,
  Pill,
  ShieldAlert,
  Stethoscope,
  Tag,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from "lucide-react";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { StatusActionButton } from "@/components/common/status-action-button";
import { useDialog } from "@/components/providers/dialog-provider";
import {
  activateMedicine,
  deactivateMedicine,
  deleteMedicine,
  getMedicine,
} from "@/features/medicines/services/medicine-service";
import type { Medicine } from "@/features/medicines/types/medicine";

export default function MedicineDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { confirm } = useDialog();
  const medicineId = params.medicineId as string;

  const [medicine, setMedicine] = useState<Medicine | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMedicine() {
    try {
      setLoading(true);
      setError(null);
      const data = await getMedicine(medicineId);
      setMedicine(data);
    } catch (loadError) {
      console.error("Failed to load medicine:", loadError);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load medicine.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (medicineId) {
      void loadMedicine();
    }
  }, [medicineId]);

  async function handleStatusChange() {
    if (!medicine) {
      return;
    }

    const action = medicine.isActive ? deactivateMedicine : activateMedicine;

    try {
      setActionLoading(true);
      await action(medicine.id);
      toast.success(
        medicine.isActive
          ? "Medicine deactivated."
          : "Medicine activated.",
      );
      await loadMedicine();
    } catch (statusError) {
      console.error("Failed to update medicine status:", statusError);
      const msg =
        statusError instanceof Error
          ? statusError.message
          : "Unable to update medicine status.";
      setError(msg);
      toast.error(msg);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete() {
    if (!medicine) {
      return;
    }

    const confirmed = await confirm({
      title: "Delete medicine",
      description: `Delete "${medicine.name}"? This cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(true);
      await deleteMedicine(medicine.id);
      toast.success("Medicine deleted.");
      router.push("/medicines");
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete medicine.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return <MedicineDetailSkeleton />;
  }

  if (error || !medicine) {
    return (
      <div className="p-6">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/medicines"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={17} />
            Back to medicines
          </Link>
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error ?? "Medicine not found."}
          </div>
        </div>
      </div>
    );
  }

  const imageUrl = medicine.imageUrl?.trim();
  const categoryLabel =
    medicine.categoryName || medicine.category || "Uncategorized";

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/medicines"
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={17} />
            Back to medicines
          </Link>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/medicines/${medicine.id}/edit`}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Pencil size={16} />
              Edit
            </Link>
            <StatusActionButton
              kind="active"
              isOn={medicine.isActive}
              onClick={() => void handleStatusChange()}
              disabled={actionLoading}
            >
              {medicine.isActive ? (
                <>
                  <ToggleLeft size={17} />
                  {actionLoading ? "Deactivating..." : "Deactivate"}
                </>
              ) : (
                <>
                  <ToggleRight size={17} />
                  {actionLoading ? "Activating..." : "Activate"}
                </>
              )}
            </StatusActionButton>
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => void handleDelete()}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={medicine.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-center text-slate-400">
                  <Pill size={32} className="mx-auto" />
                  <p className="mt-1 text-xs">No image</p>
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <StatusBadge active={medicine.isActive} />
                {medicine.isFeatured ? (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Featured
                  </span>
                ) : null}
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {medicine.name}
              </h1>
              {medicine.genericName ? (
                <p className="mt-2 text-sm text-slate-500">
                  Generic name:{" "}
                  <span className="font-medium text-slate-700">
                    {medicine.genericName}
                  </span>
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-2">
                <InfoBadge icon={<Tag size={14} />} text={categoryLabel} />
                <InfoBadge
                  icon={<Eye size={14} />}
                  text={`${medicine.viewCount ?? 0} views`}
                />
              </div>
            </div>
          </div>
        </section>

        <InfoSection title="About this medicine" icon={<Stethoscope size={19} />}>
          <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
            {medicine.description || "No description available."}
          </p>
        </InfoSection>

        {medicine.howItWorks ? (
          <InfoSection title="How it works" icon={<Stethoscope size={19} />}>
            <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
              {medicine.howItWorks}
            </p>
          </InfoSection>
        ) : null}

        <ListSection
          title="Uses"
          icon={<ListChecks size={16} />}
          items={medicine.uses}
          emptyText="No uses information added."
        />
        <ListSection
          title="Precautions"
          icon={<ShieldAlert size={16} />}
          items={medicine.precautions}
          emptyText="No precautions added."
          danger
        />
        <ListSection
          title="Side effects"
          icon={<ShieldAlert size={16} />}
          items={medicine.sideEffects}
          emptyText="No side effects added."
          danger
        />
        <ListSection
          title="Interactions"
          icon={<ShieldAlert size={16} />}
          items={medicine.interactions}
          emptyText="No interaction information added."
          danger
        />

        {medicine.storage ? (
          <InfoSection title="Storage" icon={<ShieldAlert size={19} />}>
            <p className="text-sm leading-7 text-slate-600">{medicine.storage}</p>
          </InfoSection>
        ) : null}

        <AffiliateSection medicine={medicine} />
      </div>
    </div>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
      }`}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function InfoBadge({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
      {icon}
      {text}
    </span>
  );
}

function InfoSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          {icon}
        </div>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ListSection({
  title,
  icon,
  items,
  emptyText,
  danger = false,
}: {
  title: string;
  icon: React.ReactNode;
  items?: string[];
  emptyText: string;
  danger?: boolean;
}) {
  const safeItems = (items ?? []).filter((item) => item.trim());

  return (
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
            danger ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-600"
          }`}
        >
          {icon}
        </div>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      </div>
      {safeItems.length === 0 ? (
        <p className="text-sm text-slate-400">{emptyText}</p>
      ) : (
        <ol className="space-y-2">
          {safeItems.map((item, index) => (
            <li
              key={`${title}-${index}`}
              className="flex gap-3 rounded-xl bg-slate-50 px-3 py-2.5"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-slate-500">
                {index + 1}
              </span>
              <p className="text-sm leading-6 text-slate-700">{item}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function AffiliateSection({ medicine }: { medicine: Medicine }) {
  const affiliateUrl = medicine.affiliateUrl?.trim();

  if (!affiliateUrl) {
    return (
      <section className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5">
        <h2 className="text-base font-semibold text-slate-900">
          Affiliate product link
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          No affiliate link has been added for this medicine.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            Affiliate product link
          </h2>
          <p className="mt-1 break-all text-sm text-slate-600">{affiliateUrl}</p>
        </div>
        <a
          href={affiliateUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ExternalLink size={16} />
          {medicine.affiliateLabel?.trim() || "Open affiliate link"}
        </a>
      </div>
    </section>
  );
}

function MedicineDetailSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 h-5 w-36 animate-pulse rounded bg-slate-200" />
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <div className="flex gap-6">
            <div className="h-32 w-32 animate-pulse rounded-2xl bg-slate-200" />
            <div className="flex-1 space-y-4">
              <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
              <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
