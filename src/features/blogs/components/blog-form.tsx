"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Loader2,
  Plus,
  Save,
  Trash2,
  Video,
  X,
} from "lucide-react";

import { EquipmentImageUpload } from "@/features/medical-equipment/components/equipment-image-upload";
import { VideoFileUpload } from "@/features/first-aid/components/video-file-upload";
import { RecommendationEntitySelect } from "@/features/first-aid/components/recommendation-entity-select";
import { getDoctors } from "@/features/doctors/services/doctor-service";
import type { Doctor } from "@/features/doctors/types/doctor";
import { getHealthcareFacilities } from "@/features/healthcare-facilities/services/healthcare-facility-service";
import type { HealthcareFacility } from "@/features/healthcare-facilities/types/healthcare-facility";
import { getActiveBlogCategories } from "../categories/services/blog-category-service";
import type { BlogCategory } from "../categories/types/blog-category";
import { blogFormSchema, type BlogFormValues } from "../schemas/blog-schema";
import type {
  Blog,
  BlogAffiliateProduct,
  BlogDoctorRecommendation,
  BlogHospitalRecommendation,
  BlogVideo,
} from "../types/blog";
import { BlogMultiImageUpload } from "./blog-multi-image-upload";

type Props = {
  mode: "create" | "edit";
  initialData?: Blog;
  loading?: boolean;
  onSubmit: (values: BlogFormValues) => Promise<void>;
  onCancel: () => void;
};

const fieldClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function toDateInput(value?: string) {
  if (!value) {
    return new Date().toISOString().split("T")[0];
  }
  return value.includes("T") ? value.split("T")[0] : value;
}

function buildDefaultValues(blog?: Blog): BlogFormValues {
  const imageUrls =
    blog?.imageUrls?.filter(Boolean) ??
    (blog?.imageUrl ? [blog.imageUrl] : []);
  const videos =
    blog?.videos?.length
      ? blog.videos
      : blog?.videoUrl
        ? [{ id: createId(), url: blog.videoUrl, title: "" }]
        : [];

  return {
    title: blog?.title ?? "",
    description: blog?.description ?? "",
    category: blog?.category ?? "",
    readTime: blog?.readTime ?? "",
    imageUrl: imageUrls[0] ?? "",
    imageUrls,
    videoUrl: videos[0]?.url ?? "",
    videos,
    authorName: blog?.authorName ?? "",
    authorRole: blog?.authorRole ?? "",
    publishedAt: toDateInput(blog?.publishedAt),
    content: blog?.content ?? "",
    tags: blog?.tags ?? [],
    doctorRecommendations: blog?.doctorRecommendations ?? [],
    hospitalRecommendations: blog?.hospitalRecommendations ?? [],
    affiliateProducts: blog?.affiliateProducts ?? [],
    isFeatured: blog?.isFeatured ?? false,
    isSponsored: blog?.isSponsored ?? false,
  };
}

export function BlogForm({
  mode,
  initialData,
  loading = false,
  onSubmit,
  onCancel,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BlogFormValues>({
    resolver: zodResolver(blogFormSchema),
    defaultValues: buildDefaultValues(initialData),
  });

  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [facilities, setFacilities] = useState<HealthcareFacility[]>([]);
  const [listsLoading, setListsLoading] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const tags = watch("tags");
  const imageUrls = watch("imageUrls");
  const videos = watch("videos");
  const doctorRecommendations = watch("doctorRecommendations");
  const hospitalRecommendations = watch("hospitalRecommendations");
  const affiliateProducts = watch("affiliateProducts");
  const saving = loading || isSubmitting;

  useEffect(() => {
    reset(buildDefaultValues(initialData));
  }, [initialData, reset]);

  useEffect(() => {
    let mounted = true;

    async function loadCategories() {
      try {
        setCategoriesLoading(true);
        const data = await getActiveBlogCategories();
        if (!mounted) {
          return;
        }
        setCategories(data);
        if (initialData?.category) {
          const match = data.find(
            (item) =>
              item.name.trim().toLowerCase() ===
              initialData.category.trim().toLowerCase(),
          );
          setValue("category", match?.name ?? initialData.category, {
            shouldDirty: false,
          });
        }
      } catch {
        if (mounted) {
          setCategories([]);
        }
      } finally {
        if (mounted) {
          setCategoriesLoading(false);
        }
      }
    }

    void loadCategories();
    return () => {
      mounted = false;
    };
  }, [initialData, setValue]);

  useEffect(() => {
    let cancelled = false;

    async function loadLists() {
      try {
        setListsLoading(true);
        const [doctorResponse, facilityResponse] = await Promise.all([
          getDoctors({ pageSize: 100, sortBy: "name", sortOrder: "asc" }),
          getHealthcareFacilities({ pageSize: 100 }),
        ]);
        if (!cancelled) {
          setDoctors(doctorResponse.data ?? []);
          setFacilities(facilityResponse.data ?? []);
        }
      } catch (error) {
        console.error("Failed to load recommendation lists:", error);
      } finally {
        if (!cancelled) {
          setListsLoading(false);
        }
      }
    }

    void loadLists();
    return () => {
      cancelled = true;
    };
  }, []);

  function addTag(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" && event.key !== ",") {
      return;
    }
    event.preventDefault();
    const value = event.currentTarget.value.trim();
    if (!value || tags.some((tag) => tag.toLowerCase() === value.toLowerCase())) {
      event.currentTarget.value = "";
      return;
    }
    setValue("tags", [...tags, value], { shouldDirty: true });
    event.currentTarget.value = "";
  }

  async function submit(values: BlogFormValues) {
    const cleanedImages = (values.imageUrls ?? [])
      .map((url) => String(url ?? "").trim())
      .filter(Boolean);
    const cleanedVideos = (values.videos ?? []).filter((video) =>
      String(video.url ?? "").trim(),
    );
    const cleanedDoctors = (values.doctorRecommendations ?? []).filter((item) =>
      String(item.doctorId ?? "").trim(),
    );
    const cleanedFacilities = (values.hospitalRecommendations ?? []).filter(
      (item) => String(item.hospitalId ?? "").trim(),
    );
    const cleanedProducts = (values.affiliateProducts ?? []).filter((item) =>
      String(item.name ?? "").trim(),
    );

    await onSubmit({
      ...values,
      imageUrls: cleanedImages,
      imageUrl: cleanedImages[0] ?? "",
      videos: cleanedVideos.map((video) => ({
        ...video,
        url: String(video.url).trim(),
        title: video.title ?? "",
      })),
      videoUrl: cleanedVideos[0]?.url ?? "",
      doctorRecommendations: cleanedDoctors,
      hospitalRecommendations: cleanedFacilities,
      affiliateProducts: cleanedProducts,
    });
  }

  function firstFormError(fieldErrors: typeof errors) {
    const values = Object.values(fieldErrors);
    for (const value of values) {
      if (!value) {
        continue;
      }
      if (typeof value === "object" && "message" in value && value.message) {
        return String(value.message);
      }
    }
    return "Please fix the highlighted fields and try again.";
  }

  return (
    <form
      onSubmit={handleSubmit(
        async (values) => {
          setFormError(null);
          try {
            await submit(values);
          } catch (error) {
            setFormError(
              error instanceof Error
                ? error.message
                : "Unable to save blog.",
            );
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        },
        (fieldErrors) => {
          setFormError(firstFormError(fieldErrors as typeof errors));
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      )}
      className="space-y-6 pb-24"
    >
      {formError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      ) : null}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Basic information"
          description="Title, category, and summary readers see first."
        />
        <div className="mt-6 space-y-5">
          <Field label="Title" required error={errors.title?.message}>
            <input {...register("title")} placeholder="Article title" className={fieldClass} />
          </Field>
          <Field label="Description" required error={errors.description?.message}>
            <textarea
              {...register("description")}
              rows={4}
              placeholder="Short summary..."
              className={`${fieldClass} h-auto py-3`}
            />
          </Field>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Category" required error={errors.category?.message}>
              <select
                {...register("category")}
                disabled={categoriesLoading || saving}
                className={`${fieldClass} bg-white`}
              >
                <option value="">
                  {categoriesLoading ? "Loading categories..." : "Select category"}
                </option>
                {categories.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
                {initialData?.category &&
                !categories.some(
                  (item) =>
                    item.name.trim().toLowerCase() ===
                    initialData.category.trim().toLowerCase(),
                ) ? (
                  <option value={initialData.category}>
                    {initialData.category} (current)
                  </option>
                ) : null}
              </select>
            </Field>
            <Field label="Read time" required error={errors.readTime?.message}>
              <input
                {...register("readTime")}
                placeholder="e.g. 5 min read"
                className={fieldClass}
              />
            </Field>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Images"
          description="Add one or more photos. The first image is the cover. URL or device upload."
        />
        <div className="mt-6">
          <BlogMultiImageUpload
            values={imageUrls}
            disabled={saving}
            onChange={(next) => {
              setValue("imageUrls", next, { shouldDirty: true, shouldValidate: true });
              setValue("imageUrl", next.find((url) => url.trim()) ?? "", {
                shouldDirty: true,
              });
            }}
          />
          {errors.imageUrls?.message ? (
            <p className="mt-2 text-xs font-medium text-red-600">
              {errors.imageUrls.message}
            </p>
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Videos"
          description="Paste a YouTube/Vimeo link or upload MP4/WebM/MOV from this device."
        />
        <div className="mt-6 space-y-4">
          {videos.map((video, index) => (
            <div
              key={video.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Video size={16} />
                  Video {index + 1}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setValue(
                      "videos",
                      videos.filter((_, itemIndex) => itemIndex !== index),
                      { shouldDirty: true },
                    )
                  }
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <Field label="Title">
                <input
                  value={video.title ?? ""}
                  onChange={(event) => {
                    const next = [...videos];
                    next[index] = { ...next[index], title: event.target.value };
                    setValue("videos", next, { shouldDirty: true });
                  }}
                  className={fieldClass}
                  placeholder="Optional title"
                />
              </Field>
              <div className="mt-4">
                <VideoFileUpload
                  value={video.url}
                  label="Video link or file"
                  folder="blog-videos"
                  disabled={saving}
                  onChange={(url) => {
                    const next = [...videos];
                    next[index] = { ...next[index], url };
                    setValue("videos", next, { shouldDirty: true, shouldValidate: true });
                    setValue("videoUrl", next[0]?.url ?? "", { shouldDirty: true });
                  }}
                />
              </div>
            </div>
          ))}
          <AddButton
            onClick={() => {
              const video: BlogVideo = { id: createId(), url: "", title: "" };
              setValue("videos", [...videos, video], { shouldDirty: true });
            }}
          >
            Add video
          </AddButton>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader title="Author & publishing" description="Who wrote it and when it goes live." />
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="Author name" required error={errors.authorName?.message}>
            <input {...register("authorName")} className={fieldClass} />
          </Field>
          <Field label="Author role" required error={errors.authorRole?.message}>
            <input {...register("authorRole")} placeholder="e.g. Health Expert" className={fieldClass} />
          </Field>
          <Field label="Published date" required error={errors.publishedAt?.message}>
            <input type="date" {...register("publishedAt")} className={fieldClass} />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader title="Article content" description="Full article body." />
        <div className="mt-6">
          <Field label="Content" required error={errors.content?.message}>
            <textarea
              {...register("content")}
              rows={14}
              placeholder="Write the complete article..."
              className={`${fieldClass} h-auto py-3`}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader title="Tags" description="Press Enter or comma after each tag." />
        <div className="mt-6">
          <input
            type="text"
            onKeyDown={addTag}
            placeholder="Type a tag..."
            className={fieldClass}
          />
          {tags.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {tags.map((tag, index) => (
                <button
                  key={`${tag}-${index}`}
                  type="button"
                  onClick={() =>
                    setValue(
                      "tags",
                      tags.filter((_, itemIndex) => itemIndex !== index),
                      { shouldDirty: true },
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  {tag}
                  <X size={12} />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Doctor recommendations"
          description="Attach doctors from the Doctors list."
        />
        <div className="mt-6 space-y-4">
          {doctorRecommendations.map((item, index) => (
            <RepeatableCard
              key={`doctor-${index}`}
              title={item.doctorName || `Doctor ${index + 1}`}
              onRemove={() =>
                setValue(
                  "doctorRecommendations",
                  doctorRecommendations.filter((_, itemIndex) => itemIndex !== index),
                  { shouldDirty: true },
                )
              }
            >
              <Field label="Doctor" required>
                <RecommendationEntitySelect
                  value={item.doctorId}
                  loading={listsLoading}
                  placeholder="Select a doctor"
                  searchPlaceholder="Search doctors..."
                  excludeIds={doctorRecommendations.map((entry) => entry.doctorId)}
                  options={doctors.map((doctor) => ({
                    id: doctor.id,
                    title: doctor.name,
                    subtitle: doctor.specialityName,
                    imageUrl: doctor.profileImageUrl,
                  }))}
                  onChange={(option) => {
                    const doctor = doctors.find((entry) => entry.id === option?.id);
                    const next = [...doctorRecommendations];
                    next[index] = {
                      ...next[index],
                      doctorId: doctor?.id ?? "",
                      doctorName: doctor?.name ?? "",
                      specialityName: doctor?.specialityName ?? "",
                      profileImageUrl: doctor?.profileImageUrl ?? "",
                    };
                    setValue("doctorRecommendations", next, { shouldDirty: true });
                  }}
                />
              </Field>
              <div className="mt-4">
                <Field label="Reason">
                  <textarea
                    value={item.reason ?? ""}
                    onChange={(event) => {
                      const next = [...doctorRecommendations];
                      next[index] = { ...next[index], reason: event.target.value };
                      setValue("doctorRecommendations", next, { shouldDirty: true });
                    }}
                    rows={2}
                    className={`${fieldClass} h-auto py-3`}
                  />
                </Field>
              </div>
            </RepeatableCard>
          ))}
          <AddButton
            onClick={() => {
              const recommendation: BlogDoctorRecommendation = {
                doctorId: "",
                doctorName: "",
                specialityName: "",
                profileImageUrl: "",
                reason: "",
                priority: doctorRecommendations.length,
                isActive: true,
              };
              setValue("doctorRecommendations", [...doctorRecommendations, recommendation], {
                shouldDirty: true,
              });
            }}
          >
            Add doctor
          </AddButton>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Healthcare facility recommendations"
          description="Attach facilities from the Healthcare Facilities list."
        />
        <div className="mt-6 space-y-4">
          {hospitalRecommendations.map((item, index) => (
            <RepeatableCard
              key={`facility-${index}`}
              title={item.hospitalName || `Facility ${index + 1}`}
              onRemove={() =>
                setValue(
                  "hospitalRecommendations",
                  hospitalRecommendations.filter((_, itemIndex) => itemIndex !== index),
                  { shouldDirty: true },
                )
              }
            >
              <Field label="Healthcare facility" required>
                <RecommendationEntitySelect
                  value={item.hospitalId}
                  loading={listsLoading}
                  placeholder="Select a facility"
                  searchPlaceholder="Search facilities..."
                  excludeIds={hospitalRecommendations.map((entry) => entry.hospitalId)}
                  options={facilities.map((facility) => ({
                    id: facility.id,
                    title: facility.name,
                    subtitle: [facility.typeName || facility.type, facility.city]
                      .filter(Boolean)
                      .join(" · "),
                    imageUrl: facility.logoUrl || facility.coverImageUrl,
                  }))}
                  onChange={(option) => {
                    const facility = facilities.find((entry) => entry.id === option?.id);
                    const next = [...hospitalRecommendations];
                    next[index] = {
                      ...next[index],
                      hospitalId: facility?.id ?? "",
                      hospitalName: facility?.name ?? "",
                      city: facility?.city ?? "",
                      typeName: facility?.typeName || facility?.type || "",
                    };
                    setValue("hospitalRecommendations", next, { shouldDirty: true });
                  }}
                />
              </Field>
              <div className="mt-4">
                <Field label="Reason">
                  <textarea
                    value={item.reason ?? ""}
                    onChange={(event) => {
                      const next = [...hospitalRecommendations];
                      next[index] = { ...next[index], reason: event.target.value };
                      setValue("hospitalRecommendations", next, { shouldDirty: true });
                    }}
                    rows={2}
                    className={`${fieldClass} h-auto py-3`}
                  />
                </Field>
              </div>
            </RepeatableCard>
          ))}
          <AddButton
            onClick={() => {
              const recommendation: BlogHospitalRecommendation = {
                hospitalId: "",
                hospitalName: "",
                city: "",
                typeName: "",
                reason: "",
                priority: hospitalRecommendations.length,
                isActive: true,
              };
              setValue(
                "hospitalRecommendations",
                [...hospitalRecommendations, recommendation],
                { shouldDirty: true },
              );
            }}
          >
            Add facility
          </AddButton>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Affiliate products"
          description="Add product links. The view page shows a button for each."
        />
        <div className="mt-6 space-y-4">
          {affiliateProducts.map((product, index) => (
            <RepeatableCard
              key={product.id}
              title={product.name || `Product ${index + 1}`}
              onRemove={() =>
                setValue(
                  "affiliateProducts",
                  affiliateProducts.filter((_, itemIndex) => itemIndex !== index),
                  { shouldDirty: true },
                )
              }
            >
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Product name">
                  <input
                    value={product.name}
                    onChange={(event) => {
                      const next = [...affiliateProducts];
                      next[index] = { ...next[index], name: event.target.value };
                      setValue("affiliateProducts", next, { shouldDirty: true });
                    }}
                    className={fieldClass}
                    placeholder="Product name"
                  />
                </Field>
                <Field label="Button label">
                  <input
                    value={product.affiliateLabel ?? ""}
                    onChange={(event) => {
                      const next = [...affiliateProducts];
                      next[index] = {
                        ...next[index],
                        affiliateLabel: event.target.value,
                      };
                      setValue("affiliateProducts", next, { shouldDirty: true });
                    }}
                    className={fieldClass}
                    placeholder="Buy now"
                  />
                </Field>
                <div className="md:col-span-2">
                  <EquipmentImageUpload
                    value={product.imageUrl ?? ""}
                    label="Product image"
                    folder="blog-products"
                    disabled={saving}
                    onChange={(value) => {
                      const next = [...affiliateProducts];
                      next[index] = { ...next[index], imageUrl: value };
                      setValue("affiliateProducts", next, { shouldDirty: true });
                    }}
                  />
                </div>
                <Field label="Product URL">
                  <input
                    value={product.productUrl ?? ""}
                    onChange={(event) => {
                      const next = [...affiliateProducts];
                      next[index] = { ...next[index], productUrl: event.target.value };
                      setValue("affiliateProducts", next, { shouldDirty: true });
                    }}
                    className={fieldClass}
                    placeholder="https://..."
                  />
                </Field>
                <Field label="Affiliate URL">
                  <input
                    value={product.affiliateUrl ?? ""}
                    onChange={(event) => {
                      const next = [...affiliateProducts];
                      next[index] = {
                        ...next[index],
                        affiliateUrl: event.target.value,
                      };
                      setValue("affiliateProducts", next, { shouldDirty: true });
                    }}
                    className={fieldClass}
                    placeholder="https://..."
                  />
                </Field>
                <div className="md:col-span-2">
                  <Field label="Description">
                    <textarea
                      value={product.description ?? ""}
                      onChange={(event) => {
                        const next = [...affiliateProducts];
                        next[index] = {
                          ...next[index],
                          description: event.target.value,
                        };
                        setValue("affiliateProducts", next, { shouldDirty: true });
                      }}
                      rows={2}
                      className={`${fieldClass} h-auto py-3`}
                    />
                  </Field>
                </div>
              </div>
            </RepeatableCard>
          ))}
          <AddButton
            onClick={() => {
              const product: BlogAffiliateProduct = {
                id: createId(),
                name: "",
                description: "",
                imageUrl: "",
                productUrl: "",
                affiliateUrl: "",
                affiliateLabel: "Buy now",
                isActive: true,
              };
              setValue("affiliateProducts", [...affiliateProducts, product], {
                shouldDirty: true,
              });
            }}
          >
            Add affiliate product
          </AddButton>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">Visibility</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <input type="checkbox" {...register("isFeatured")} className="mt-0.5 h-4 w-4" />
            <span>
              <span className="block text-sm font-semibold">Featured</span>
              <span className="text-xs text-slate-500">Show in featured sections.</span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <input type="checkbox" {...register("isSponsored")} className="mt-0.5 h-4 w-4" />
            <span>
              <span className="block text-sm font-semibold">Sponsored</span>
              <span className="text-xs text-slate-500">Mark as a sponsored article.</span>
            </span>
          </label>
        </div>
      </section>

      <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft size={17} />
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          {saving ? "Saving..." : mode === "edit" ? "Save changes" : "Create blog"}
        </button>
      </div>
    </form>
  );
}

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
        {required ? <span className="ml-1 text-red-500">*</span> : null}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}

function RepeatableCard({
  title,
  onRemove,
  children,
}: {
  title: string;
  onRemove: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        <button type="button" onClick={onRemove} className="rounded-lg p-2 text-red-500 hover:bg-red-50">
          <Trash2 size={16} />
        </button>
      </div>
      {children}
    </div>
  );
}

function AddButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 items-center gap-2 rounded-xl border border-dashed border-blue-300 px-4 text-sm font-semibold text-blue-600 hover:bg-blue-50"
    >
      <Plus size={16} />
      {children}
    </button>
  );
}
