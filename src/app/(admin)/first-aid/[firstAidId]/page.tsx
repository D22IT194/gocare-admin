"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  ExternalLink,
  Eye,
  HeartPulse,
  Image as ImageIcon,
  ListChecks,
  Package,
  Pencil,
  PlayCircle,
  ShoppingBag,
  Stethoscope,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from "lucide-react";

import { StatusActionButton } from "@/components/common/status-action-button";
import { AdminPageSkeleton } from "@/components/common/skeleton";
import { useDialog } from "@/components/providers/dialog-provider";
import { toast } from "sonner";
import {
  activateFirstAid,
  deactivateFirstAid,
  deleteFirstAid,
  getFirstAid,
} from "@/features/first-aid/services/first-aid-service";
import type { FirstAid } from "@/features/first-aid/types/first-aid";

type Props = {
  params: Promise<{
    firstAidId: string;
  }>;
};

export default function FirstAidDetailPage({ params }: Props) {
  const router = useRouter();
  const { confirm, alert } = useDialog();
  const [firstAid, setFirstAid] = useState<FirstAid | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [firstAidId, setFirstAidId] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadFirstAid() {
      try {
        setLoading(true);
        setError(null);
        const { firstAidId: id } = await params;
        if (!id) {
          throw new Error("First Aid ID is missing.");
        }
        if (mounted) {
          setFirstAidId(id);
        }
        const data = await getFirstAid(id);
        if (mounted) {
          setFirstAid(data);
        }
      } catch (loadError) {
        if (mounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load First Aid.",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadFirstAid();
    return () => {
      mounted = false;
    };
  }, [params]);

  async function handleStatusChange() {
    if (!firstAid) {
      return;
    }

    try {
      setActionLoading(true);
      if (firstAid.isActive) {
        await deactivateFirstAid(firstAid.id);
        toast.success("First aid guide deactivated.");
      } else {
        await activateFirstAid(firstAid.id);
        toast.success("First aid guide activated.");
      }
      setFirstAid(await getFirstAid(firstAid.id));
    } catch (statusError) {
      const msg =
        statusError instanceof Error
          ? statusError.message
          : "Unable to update status.";
      toast.error(msg);
      await alert({
        title: "Unable to update status",
        description: msg,
        variant: "danger",
      });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete() {
    if (!firstAid) {
      return;
    }

    const confirmed = await confirm({
      title: "Delete first aid",
      description: `Delete "${firstAid.title}"? This cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(true);
      await deleteFirstAid(firstAid.id);
      toast.success("First aid guide deleted successfully.");
      router.push("/first-aid");
    } catch (deleteError) {
      const msg =
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete first aid.";
      toast.error(msg);
      await alert({
        title: "Unable to delete first aid",
        description: msg,
        variant: "danger",
      });
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return <AdminPageSkeleton variant="detail" />;
  }

  if (error || !firstAid) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/first-aid"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to First Aid
          </Link>
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h1 className="text-lg font-bold text-red-800">
              Unable to load First Aid
            </h1>
            <p className="mt-2 text-sm text-red-700">
              {error ?? "First Aid guide not found."}
            </p>
            {firstAidId ? (
              <p className="mt-3 text-xs text-red-600">ID: {firstAidId}</p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const imageUrl = firstAid.imageUrl?.trim();
  const stepImages = firstAid.stepImages ?? [];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/first-aid"
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={17} />
            Back to First Aid
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/first-aid/${firstAid.id}/edit`}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Pencil size={16} />
              Edit
            </Link>
            <StatusActionButton
              kind="active"
              isOn={firstAid.isActive}
              disabled={actionLoading}
              onClick={() => void handleStatusChange()}
            >
              {firstAid.isActive ? (
                <>
                  <ToggleLeft size={16} />
                  Deactivate
                </>
              ) : (
                <>
                  <ToggleRight size={16} />
                  Activate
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

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-0 md:grid-cols-[280px_1fr]">
            <div className="flex min-h-[220px] items-center justify-center bg-slate-50">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={firstAid.title}
                  className="h-full max-h-80 w-full object-cover"
                />
              ) : (
                <div className="text-center text-slate-400">
                  <span className="text-5xl">{firstAid.icon || "🩹"}</span>
                  <p className="mt-2 text-xs">No image</p>
                </div>
              )}
            </div>
            <div className="p-5 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    firstAid.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {firstAid.isActive ? "Active" : "Inactive"}
                </span>
                {firstAid.isFeatured ? (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Featured
                  </span>
                ) : null}
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {firstAid.title}
              </h1>
              <p className="mt-2 text-sm text-slate-500">/{firstAid.slug}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <InfoBadge
                  icon={<HeartPulse size={14} />}
                  text={firstAid.category || "Uncategorized"}
                />
                <InfoBadge
                  icon={<ListChecks size={14} />}
                  text={`${firstAid.steps?.length ?? 0} steps`}
                />
                <InfoBadge
                  icon={<Eye size={14} />}
                  text={`${firstAid.viewCount ?? 0} views`}
                />
              </div>
              <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {firstAid.description || "No description available."}
              </p>
            </div>
          </div>
        </section>

        <InfoSection
          title="Required items"
          icon={<Package size={18} />}
        >
          {firstAid.requiredItems?.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {firstAid.requiredItems.map((item, index) => (
                <div
                  key={`${item}-${index}`}
                  className="flex items-start gap-3 rounded-xl bg-slate-50 px-3 py-3"
                >
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />
                  <span className="text-sm text-slate-700">{item}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyText text="No required items added." />
          )}
        </InfoSection>

        <InfoSection title="First aid steps" icon={<ListChecks size={18} />}>
          {firstAid.steps?.length ? (
            <div className="space-y-4">
              {firstAid.steps.map((step, index) => {
                const images = stepImages.filter(
                  (image) => image.stepIndex === index,
                );
                return (
                  <div
                    key={`${step}-${index}`}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                        {index + 1}
                      </div>
                      <p className="pt-1 text-sm leading-6 text-slate-700">
                        {step}
                      </p>
                    </div>
                    {images.length > 0 ? (
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {images.map((image) => (
                          <figure
                            key={image.id}
                            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                          >
                            <img
                              src={image.imageUrl}
                              alt={image.caption || `Step ${index + 1}`}
                              className="aspect-video w-full object-cover"
                            />
                            {image.caption ? (
                              <figcaption className="px-3 py-2 text-xs text-slate-500">
                                {image.caption}
                              </figcaption>
                            ) : null}
                          </figure>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyText text="No steps added." />
          )}
        </InfoSection>

        {stepImages.some(
          (image) =>
            image.stepIndex < 0 ||
            image.stepIndex >= (firstAid.steps?.length ?? 0),
        ) ? (
          <InfoSection title="Other step images" icon={<ImageIcon size={18} />}>
            <div className="grid gap-4 sm:grid-cols-2">
              {stepImages
                .filter(
                  (image) =>
                    image.stepIndex < 0 ||
                    image.stepIndex >= (firstAid.steps?.length ?? 0),
                )
                .map((image) => (
                  <figure
                    key={image.id}
                    className="overflow-hidden rounded-xl border border-slate-200"
                  >
                    <img
                      src={image.imageUrl}
                      alt={image.caption || "Step image"}
                      className="aspect-video w-full object-cover"
                    />
                    {image.caption ? (
                      <figcaption className="px-3 py-2 text-xs text-slate-500">
                        {image.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                ))}
            </div>
          </InfoSection>
        ) : null}

        <InfoSection
          title="What not to do"
          icon={<AlertTriangle size={18} />}
          tone="danger"
        >
          {firstAid.doNot?.length ? (
            <div className="space-y-3">
              {firstAid.doNot.map((warning, index) => (
                <div
                  key={`${warning}-${index}`}
                  className="flex items-start gap-3 rounded-xl bg-red-50 px-3 py-3"
                >
                  <AlertTriangle
                    size={16}
                    className="mt-0.5 shrink-0 text-red-500"
                  />
                  <span className="text-sm leading-6 text-red-800">
                    {warning}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyText text="No warnings added." />
          )}
        </InfoSection>

        <InfoSection
          title="When to call emergency"
          icon={<AlertTriangle size={18} />}
          tone="warning"
        >
          <p className="whitespace-pre-wrap text-sm leading-7 text-amber-950">
            {firstAid.whenToCallEmergency || "No emergency guidance provided."}
          </p>
        </InfoSection>

        <InfoSection title="Videos" icon={<PlayCircle size={18} />}>
          {firstAid.videos?.length ? (
            <div className="space-y-3">
              {firstAid.videos.map((video) => (
                <a
                  key={video.id}
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-4 rounded-2xl border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <div className="h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {video.thumbnailUrl ? (
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-blue-600">
                        <PlayCircle size={28} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">{video.title}</p>
                    {video.description ? (
                      <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                        {video.description}
                      </p>
                    ) : null}
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                      {video.platform ?? "video"}
                      <ExternalLink size={12} />
                    </p>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <EmptyText text="No videos added." />
          )}
        </InfoSection>

        <InfoSection
          title="Recommended doctors"
          icon={<Stethoscope size={18} />}
        >
          {firstAid.doctorRecommendations?.length ? (
            <div className="space-y-3">
              {firstAid.doctorRecommendations.map((doctor, index) => (
                <Link
                  key={`${doctor.doctorId}-${index}`}
                  href={`/doctors/${doctor.doctorId}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {doctor.profileImageUrl ? (
                      <img
                        src={doctor.profileImageUrl}
                        alt={doctor.doctorName || doctor.doctorId}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Stethoscope size={18} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {doctor.doctorName || doctor.doctorId}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {doctor.specialityName || "Doctor"}
                        {doctor.reason ? ` · ${doctor.reason}` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    Priority {doctor.priority}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyText text="No doctor recommendations." />
          )}
        </InfoSection>

        <InfoSection
          title="Recommended hospitals"
          icon={<Building2 size={18} />}
        >
          {firstAid.hospitalRecommendations?.length ? (
            <div className="space-y-3">
              {firstAid.hospitalRecommendations.map((hospital, index) => (
                <Link
                  key={`${hospital.hospitalId}-${index}`}
                  href={`/healthcare/facilities/${hospital.hospitalId}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {hospital.hospitalName || hospital.hospitalId}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {[hospital.typeName, hospital.city]
                        .filter(Boolean)
                        .join(" · ") || "Healthcare facility"}
                      {hospital.reason ? ` · ${hospital.reason}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    Priority {hospital.priority}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyText text="No hospital recommendations." />
          )}
        </InfoSection>

        <InfoSection
          title="Recommended products"
          icon={<ShoppingBag size={18} />}
        >
          {firstAid.products?.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {firstAid.products.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-slate-200"
                >
                  <div className="flex gap-4 p-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-300">
                          <ShoppingBag size={22} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">
                        {product.name}
                      </p>
                      {product.description ? (
                        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                          {product.description}
                        </p>
                      ) : null}
                      {product.price != null ? (
                        <p className="mt-2 text-sm font-semibold text-slate-900">
                          ₹{product.price}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  {product.affiliateUrl || product.productUrl ? (
                    <div className="border-t border-slate-100 px-4 py-3">
                      <a
                        href={product.affiliateUrl || product.productUrl || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                      >
                        {product.affiliateLabel || "View product"}
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          ) : (
            <EmptyText text="No products added." />
          )}
        </InfoSection>

        <div className="rounded-xl bg-slate-50 px-5 py-4 text-xs text-slate-500">
          <div className="flex flex-wrap gap-x-8 gap-y-2">
            <span>ID: {firstAid.id}</span>
            {firstAid.createdAt ? (
              <span>
                Created: {new Date(firstAid.createdAt).toLocaleString()}
              </span>
            ) : null}
            {firstAid.updatedAt ? (
              <span>
                Updated: {new Date(firstAid.updatedAt).toLocaleString()}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoBadge({ icon, text }: { icon: ReactNode; text: string }) {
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
  tone = "default",
  children,
}: {
  title: string;
  icon: ReactNode;
  tone?: "default" | "danger" | "warning";
  children: ReactNode;
}) {
  const classes =
    tone === "danger"
      ? "border-red-100 bg-white"
      : tone === "warning"
        ? "border-amber-200 bg-amber-50"
        : "border-slate-200 bg-white";

  return (
    <section className={`rounded-2xl border ${classes} p-5 shadow-sm sm:p-6`}>
      <div className="mb-4 flex items-center gap-2">
        <span className="text-blue-600">{icon}</span>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function EmptyText({ text }: { text: string }) {
  return <p className="text-sm text-slate-400">{text}</p>;
}
