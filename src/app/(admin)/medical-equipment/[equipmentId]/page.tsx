"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  Eye,
  ListChecks,
  Package,
  Pencil,
  RefreshCw,
  Tag,
} from "lucide-react";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { AdminPageSkeleton } from "@/components/common/skeleton";
import { PublicationStatusBadge } from "@/components/common/publication-status-badge";
import { getMedicalEquipmentById } from "@/features/medical-equipment/services/medical-equipment-service";
import type { MedicalEquipment } from "@/features/medical-equipment/types/medical-equipment";

export default function MedicalEquipmentDetailPage() {
  const params = useParams<{ equipmentId: string }>();
  const equipmentId = params?.equipmentId;

  const [equipment, setEquipment] = useState<MedicalEquipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEquipment = useCallback(async () => {
    if (!equipmentId) {
      setError("Equipment ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const result = await getMedicalEquipmentById(equipmentId);
      setEquipment(result);
    } catch (loadError) {
      console.error("Failed to load medical equipment:", loadError);
      setEquipment(null);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load medical equipment.",
      );
    } finally {
      setLoading(false);
    }
  }, [equipmentId]);

  useEffect(() => {
    void loadEquipment();
  }, [loadEquipment]);

  if (loading) {
    return <AdminPageSkeleton variant="detail" />;
  }

  if (error || !equipment) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/medical-equipment"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to medical equipment
          </Link>
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error ?? "Medical equipment not found."}
          </div>
        </div>
      </div>
    );
  }

  const imageUrl = equipment.imageUrl?.trim();
  const affiliateUrl = equipment.affiliateUrl?.trim();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/medical-equipment"
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to medical equipment
          </Link>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadEquipment()}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
            <Link
              href={`/medical-equipment/${equipment.id}/edit`}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Pencil size={16} />
              Edit
            </Link>
          </div>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={equipment.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-center text-slate-400">
                  <Package size={32} className="mx-auto" />
                  <p className="mt-1 text-xs">No image</p>
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <PublicationStatusBadge
                  isActive={equipment.isActive}
                  publishedAt={equipment.publishedAt}
                />
                {equipment.isFeatured && (
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                    Featured
                  </span>
                )}
                {equipment.isSponsored && (
                  <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                    Sponsored
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {equipment.name}
              </h1>

              {equipment.brand ? (
                <p className="mt-1 text-sm text-slate-500">
                  Brand:{" "}
                  <span className="font-medium text-slate-700">
                    {equipment.brand}
                  </span>
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                <InfoBadge icon={<Tag size={14} />} text={equipment.category} />
                <InfoBadge
                  icon={<Eye size={14} />}
                  text={`${equipment.viewCount ?? 0} views`}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">
            About this equipment
          </h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
            {equipment.description || "No description provided."}
          </p>
        </section>

        {affiliateUrl ? (
          <section className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-slate-900">
                  Affiliate product link
                </h2>
                <p className="mt-1 break-all text-sm text-slate-600">
                  {affiliateUrl}
                </p>
              </div>
              <a
                href={affiliateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <ExternalLink size={16} />
                {equipment.affiliateLabel?.trim() || "Open affiliate link"}
              </a>
            </div>
          </section>
        ) : (
          <section className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Affiliate product link
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              No affiliate link has been added for this equipment.
            </p>
          </section>
        )}

        <ListSection
          title="Features"
          icon={<ListChecks size={16} />}
          items={equipment.features}
          emptyText="No features added."
        />

        <ListSection
          title="Usage instructions"
          icon={<ListChecks size={16} />}
          items={equipment.usageInstructions}
          emptyText="No usage instructions added."
        />

        <ListSection
          title="Considerations & precautions"
          icon={<AlertTriangle size={16} />}
          items={equipment.considerations}
          emptyText="No considerations added."
          danger
        />

        <section className="mt-5 grid gap-5 sm:grid-cols-2">
          <MetadataCard
            icon={<CalendarDays size={16} />}
            label="Created"
            value={formatDate(equipment.createdAt)}
          />
          <MetadataCard
            icon={<CalendarDays size={16} />}
            label="Last updated"
            value={formatDate(equipment.updatedAt)}
          />
        </section>
      </div>
    </div>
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
  const safeItems = items ?? [];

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

function MetadataCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

function formatDate(value?: string | null) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}
