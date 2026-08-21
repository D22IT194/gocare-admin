"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Image as ImageIcon,
  Loader2,
  Plus,
  Save,
  ShoppingBag,
  Stethoscope,
  Trash2,
  Video,
} from "lucide-react";

import { EquipmentImageUpload } from "@/features/medical-equipment/components/equipment-image-upload";
import { getDoctors } from "@/features/doctors/services/doctor-service";
import type { Doctor } from "@/features/doctors/types/doctor";
import { getHealthcareFacilities } from "@/features/healthcare-facilities/services/healthcare-facility-service";
import type { HealthcareFacility } from "@/features/healthcare-facilities/types/healthcare-facility";
import { useFirstAidCategories } from "../categories/hooks/use-first-aid-categories";
import { firstAidSchema } from "../schemas/first-aid-schema";
import type { FirstAidFormValues } from "../schemas/first-aid-schema";
import {
  createFirstAid,
  updateFirstAid,
} from "../services/first-aid-service";
import type {
  DoctorRecommendation,
  FirstAid,
  FirstAidProduct,
  FirstAidStepImage,
  FirstAidVideo,
  HospitalRecommendation,
} from "../types/first-aid";
import { RecommendationEntitySelect } from "./recommendation-entity-select";
import { VideoFileUpload } from "./video-file-upload";

type Props = {
  firstAid?: FirstAid;
};

const fieldClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const textareaClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const defaultValues: FirstAidFormValues = {
  title: "",
  slug: "",
  description: "",
  icon: "🩹",
  imageUrl: "",
  categoryId: "",
  requiredItems: [],
  steps: [""],
  doNot: [],
  whenToCallEmergency: "",
  videos: [],
  stepImages: [],
  doctorRecommendations: [],
  hospitalRecommendations: [],
  products: [],
  isActive: true,
  isFeatured: false,
};

export function FirstAidForm({ firstAid }: Props) {
  const router = useRouter();
  const isEdit = Boolean(firstAid);
  const { categories } = useFirstAidCategories();

  const [form, setForm] = useState<FirstAidFormValues>(defaultValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [facilities, setFacilities] = useState<HealthcareFacility[]>([]);
  const [listsLoading, setListsLoading] = useState(true);

  useEffect(() => {
    if (!firstAid) {
      return;
    }

    setForm({
      title: firstAid.title ?? "",
      slug: firstAid.slug ?? "",
      description: firstAid.description ?? "",
      icon: firstAid.icon ?? "🩹",
      imageUrl: firstAid.imageUrl ?? "",
      categoryId: firstAid.categoryId ?? "",
      requiredItems: firstAid.requiredItems ?? [],
      steps: firstAid.steps?.length ? firstAid.steps : [""],
      doNot: firstAid.doNot ?? [],
      whenToCallEmergency: firstAid.whenToCallEmergency ?? "",
      videos: firstAid.videos ?? [],
      stepImages: firstAid.stepImages ?? [],
      doctorRecommendations: firstAid.doctorRecommendations ?? [],
      hospitalRecommendations: firstAid.hospitalRecommendations ?? [],
      products: firstAid.products ?? [],
      isActive: firstAid.isActive ?? true,
      isFeatured: firstAid.isFeatured ?? false,
    });
  }, [firstAid]);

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
      } catch (loadError) {
        console.error("Failed to load recommendation lists:", loadError);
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

  function updateField<K extends keyof FirstAidFormValues>(
    field: K,
    value: FirstAidFormValues[K],
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      const next = { ...previous };
      delete next[String(field)];
      return next;
    });
  }

  function handleTitleChange(value: string) {
    setForm((previous) => ({
      ...previous,
      title: value,
      ...(isEdit ? {} : { slug: slugify(value) }),
    }));
  }

  function updateList(field: "requiredItems" | "steps" | "doNot", index: number, value: string) {
    const items = [...form[field]];
    items[index] = value;
    updateField(field, items);
  }

  function removeList(field: "requiredItems" | "steps" | "doNot", index: number) {
    if (field === "steps" && form.steps.length <= 1) {
      return;
    }
    updateField(
      field,
      form[field].filter((_, itemIndex) => itemIndex !== index),
    );
  }

  function addVideo() {
    const video: FirstAidVideo = {
      id: createId(),
      title: "",
      description: "",
      url: "",
      thumbnailUrl: "",
      platform: "youtube",
      durationSeconds: null,
      isActive: true,
    };
    updateField("videos", [...form.videos, video]);
  }

  function updateVideo(index: number, field: keyof FirstAidVideo, value: unknown) {
    const videos = [...form.videos];
    videos[index] = { ...videos[index], [field]: value };
    updateField("videos", videos);
  }

  function addStepImage() {
    const stepImage: FirstAidStepImage = {
      id: createId(),
      stepIndex: 0,
      imageUrl: "",
      caption: "",
    };
    updateField("stepImages", [...form.stepImages, stepImage]);
  }

  function updateStepImage(
    index: number,
    field: keyof FirstAidStepImage,
    value: unknown,
  ) {
    const images = [...form.stepImages];
    images[index] = { ...images[index], [field]: value };
    updateField("stepImages", images);
  }

  function addDoctorRecommendation() {
    const recommendation: DoctorRecommendation = {
      doctorId: "",
      doctorName: "",
      specialityName: "",
      profileImageUrl: "",
      reason: "",
      priority: 0,
      isActive: true,
    };
    updateField("doctorRecommendations", [
      ...form.doctorRecommendations,
      recommendation,
    ]);
  }

  function updateDoctorRecommendation(
    index: number,
    patch: Partial<DoctorRecommendation>,
  ) {
    const items = [...form.doctorRecommendations];
    items[index] = { ...items[index], ...patch };
    updateField("doctorRecommendations", items);
  }

  function addHospitalRecommendation() {
    const recommendation: HospitalRecommendation = {
      hospitalId: "",
      hospitalName: "",
      city: "",
      typeName: "",
      reason: "",
      priority: 0,
      isActive: true,
    };
    updateField("hospitalRecommendations", [
      ...form.hospitalRecommendations,
      recommendation,
    ]);
  }

  function updateHospitalRecommendation(
    index: number,
    patch: Partial<HospitalRecommendation>,
  ) {
    const items = [...form.hospitalRecommendations];
    items[index] = { ...items[index], ...patch };
    updateField("hospitalRecommendations", items);
  }

  function addProduct() {
    const product: FirstAidProduct = {
      id: createId(),
      name: "",
      description: "",
      imageUrl: "",
      productUrl: "",
      affiliateUrl: "",
      affiliateLabel: "",
      price: null,
      priority: 0,
      isActive: true,
    };
    updateField("products", [...form.products, product]);
  }

  function updateProduct(index: number, field: keyof FirstAidProduct, value: unknown) {
    const products = [...form.products];
    products[index] = { ...products[index], [field]: value };
    updateField("products", products);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setErrors({});

    const result = firstAidSchema.safeParse(form);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const path = issue.path.join(".");
        if (!fieldErrors[path]) {
          fieldErrors[path] = issue.message;
        }
      });
      setErrors(fieldErrors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    try {
      setSaving(true);
      if (isEdit && firstAid) {
        await updateFirstAid(firstAid.id, result.data);
        router.push(`/first-aid/${firstAid.id}`);
      } else {
        await createFirstAid(result.data);
        router.push("/first-aid");
      }
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Unable to save first aid guide.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-28">
      {serverError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {serverError}
        </div>
      ) : null}

      <FormSection
        title="Basic information"
        description="Title, category, and the copy users see first."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Title" required error={errors.title}>
            <input
              value={form.title}
              onChange={(event) => handleTitleChange(event.target.value)}
              placeholder="Example: Burns"
              className={fieldClass}
            />
          </Field>
          <Field label="Slug" required error={errors.slug}>
            <input
              value={form.slug}
              onChange={(event) => updateField("slug", event.target.value)}
              placeholder="burns"
              className={fieldClass}
            />
          </Field>
          <Field label="Category" required error={errors.categoryId}>
            <select
              value={form.categoryId}
              onChange={(event) => updateField("categoryId", event.target.value)}
              className={`${fieldClass} bg-white`}
            >
              <option value="">Select category</option>
              {(categories ?? []).map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Icon" error={errors.icon}>
            <input
              value={form.icon}
              onChange={(event) => updateField("icon", event.target.value)}
              placeholder="🩹"
              className={fieldClass}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Description" required error={errors.description}>
              <textarea
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                rows={4}
                placeholder="Describe this first aid condition..."
                className={textareaClass}
              />
            </Field>
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Main image"
        description="Hero photo for this guide. Paste a URL or upload from this device."
      >
        <EquipmentImageUpload
          value={form.imageUrl ?? ""}
          label="Main image"
          description="JPG, PNG, or WebP. Shown on the list and detail screens."
          folder="first-aid"
          disabled={saving}
          onChange={(value) => updateField("imageUrl", value)}
        />
        {errors.imageUrl ? (
          <p className="mt-2 text-xs font-medium text-red-600">
            {errors.imageUrl}
          </p>
        ) : null}
      </FormSection>

      <FormSection
        title="Required items"
        description="Supplies the user may need before starting."
      >
        <RepeatableList
          items={form.requiredItems}
          placeholder="Example: Clean bandage"
          addLabel="Add required item"
          onAdd={() =>
            updateField("requiredItems", [...form.requiredItems, ""])
          }
          onChange={(index, value) => updateList("requiredItems", index, value)}
          onRemove={(index) => removeList("requiredItems", index)}
        />
      </FormSection>

      <FormSection
        title="First aid steps"
        description="Numbered instructions shown in the app."
      >
        <div className="space-y-3">
          {form.steps.map((step, index) => (
            <div
              key={`step-${index}`}
              className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex h-8 items-center gap-2 rounded-full bg-blue-600 px-3 text-xs font-bold text-white">
                  Step {index + 1}
                </span>
                {form.steps.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeList("steps", index)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                ) : null}
              </div>
              <textarea
                value={step}
                onChange={(event) =>
                  updateList("steps", index, event.target.value)
                }
                rows={3}
                placeholder={`Describe step ${index + 1}...`}
                className={textareaClass}
              />
              {errors[`steps.${index}`] ? (
                <p className="mt-2 text-xs font-medium text-red-600">
                  {errors[`steps.${index}`]}
                </p>
              ) : null}
            </div>
          ))}
          <AddButton onClick={() => updateField("steps", [...form.steps, ""])}>
            Add step
          </AddButton>
        </div>
      </FormSection>

      <FormSection
        title="Step images"
        description="Optional photos tied to a specific step."
        icon={<ImageIcon size={18} />}
      >
        <div className="space-y-4">
          {form.stepImages.map((image, index) => (
            <RepeatableCard
              key={image.id}
              title={`Step image ${index + 1}`}
              onRemove={() =>
                updateField(
                  "stepImages",
                  form.stepImages.filter((_, itemIndex) => itemIndex !== index),
                )
              }
            >
              <div className="grid gap-5 md:grid-cols-3">
                <Field label="Step">
                  <select
                    value={image.stepIndex}
                    onChange={(event) =>
                      updateStepImage(
                        index,
                        "stepIndex",
                        Number(event.target.value),
                      )
                    }
                    className={`${fieldClass} bg-white`}
                  >
                    {form.steps.map((_, stepIndex) => (
                      <option key={stepIndex} value={stepIndex}>
                        Step {stepIndex + 1}
                      </option>
                    ))}
                  </select>
                </Field>
                <div className="md:col-span-2">
                  <Field label="Caption">
                    <input
                      value={image.caption ?? ""}
                      onChange={(event) =>
                        updateStepImage(index, "caption", event.target.value)
                      }
                      className={fieldClass}
                      placeholder="Short caption"
                    />
                  </Field>
                </div>
                <div className="md:col-span-3">
                  <EquipmentImageUpload
                    value={image.imageUrl}
                    label="Step photo"
                    description="Paste a URL or upload from this device."
                    folder="first-aid-step-images"
                    disabled={saving}
                    onChange={(value) =>
                      updateStepImage(index, "imageUrl", value)
                    }
                  />
                </div>
              </div>
            </RepeatableCard>
          ))}
          <AddButton onClick={addStepImage}>Add step image</AddButton>
        </div>
      </FormSection>

      <FormSection
        title="What not to do"
        description="Warnings users should never skip."
        icon={<AlertTriangle size={18} className="text-red-500" />}
        tone="danger"
      >
        <RepeatableList
          items={form.doNot}
          placeholder="Example: Do not apply ice directly"
          addLabel="Add warning"
          onAdd={() => updateField("doNot", [...form.doNot, ""])}
          onChange={(index, value) => updateList("doNot", index, value)}
          onRemove={(index) => removeList("doNot", index)}
        />
      </FormSection>

      <FormSection
        title="When to call emergency"
        description="Tell users when they must get professional help."
        tone="warning"
      >
        <textarea
          value={form.whenToCallEmergency}
          onChange={(event) =>
            updateField("whenToCallEmergency", event.target.value)
          }
          rows={5}
          placeholder="Call emergency services immediately if..."
          className={textareaClass}
        />
        {errors.whenToCallEmergency ? (
          <p className="mt-2 text-xs font-medium text-red-600">
            {errors.whenToCallEmergency}
          </p>
        ) : null}
      </FormSection>

      <FormSection
        title="Videos"
        description="YouTube/Vimeo link or a file uploaded from this device."
        icon={<Video size={18} />}
      >
        <div className="space-y-4">
          {form.videos.map((video, index) => (
            <RepeatableCard
              key={video.id}
              title={`Video ${index + 1}`}
              onRemove={() =>
                updateField(
                  "videos",
                  form.videos.filter((_, itemIndex) => itemIndex !== index),
                )
              }
            >
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Title">
                  <input
                    value={video.title}
                    onChange={(event) =>
                      updateVideo(index, "title", event.target.value)
                    }
                    className={fieldClass}
                    placeholder="Video title"
                  />
                </Field>
                <Field label="Platform">
                  <select
                    value={video.platform ?? "other"}
                    onChange={(event) =>
                      updateVideo(index, "platform", event.target.value)
                    }
                    className={`${fieldClass} bg-white`}
                  >
                    <option value="youtube">YouTube</option>
                    <option value="vimeo">Vimeo</option>
                    <option value="other">Other / uploaded file</option>
                  </select>
                </Field>
                <div className="md:col-span-2">
                  <VideoFileUpload
                    value={video.url}
                    label="Video link or file"
                    description="Paste a streaming URL, or upload MP4/WebM/MOV."
                    folder="first-aid-videos"
                    disabled={saving}
                    onChange={(value) => updateVideo(index, "url", value)}
                    onDeviceUpload={() => updateVideo(index, "platform", "other")}
                  />
                </div>
                <div className="md:col-span-2">
                  <EquipmentImageUpload
                    value={video.thumbnailUrl ?? ""}
                    label="Thumbnail"
                    description="Optional poster image."
                    folder="first-aid-video-thumbnails"
                    disabled={saving}
                    onChange={(value) =>
                      updateVideo(index, "thumbnailUrl", value)
                    }
                  />
                </div>
                <Field label="Duration (seconds)">
                  <input
                    type="number"
                    min="0"
                    value={video.durationSeconds ?? ""}
                    onChange={(event) =>
                      updateVideo(
                        index,
                        "durationSeconds",
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                      )
                    }
                    className={fieldClass}
                  />
                </Field>
                <label className="flex items-center gap-2 self-end pb-1 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={video.isActive}
                    onChange={(event) =>
                      updateVideo(index, "isActive", event.target.checked)
                    }
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Active
                </label>
                <div className="md:col-span-2">
                  <Field label="Description">
                    <textarea
                      value={video.description ?? ""}
                      onChange={(event) =>
                        updateVideo(index, "description", event.target.value)
                      }
                      rows={3}
                      className={textareaClass}
                    />
                  </Field>
                </div>
              </div>
            </RepeatableCard>
          ))}
          <AddButton onClick={addVideo}>Add video</AddButton>
        </div>
      </FormSection>

      <FormSection
        title="Doctor recommendations"
        description="Attach doctors from the Doctors list."
        icon={<Stethoscope size={18} />}
      >
        <div className="space-y-4">
          {form.doctorRecommendations.map((item, index) => (
            <RepeatableCard
              key={`doctor-${index}`}
              title={item.doctorName || `Doctor ${index + 1}`}
              onRemove={() =>
                updateField(
                  "doctorRecommendations",
                  form.doctorRecommendations.filter(
                    (_, itemIndex) => itemIndex !== index,
                  ),
                )
              }
            >
              <div className="grid gap-5 md:grid-cols-3">
                <div className="md:col-span-3">
                  <Field label="Doctor" required>
                    <RecommendationEntitySelect
                      value={item.doctorId}
                      loading={listsLoading}
                      placeholder="Select a doctor"
                      searchPlaceholder="Search doctors by name or speciality..."
                      excludeIds={form.doctorRecommendations.map(
                        (recommendation) => recommendation.doctorId,
                      )}
                      options={doctors.map((doctor) => ({
                        id: doctor.id,
                        title: doctor.name,
                        subtitle: doctor.specialityName || doctor.qualification,
                        imageUrl: doctor.profileImageUrl,
                      }))}
                      onChange={(option) => {
                        const doctor = doctors.find(
                          (entry) => entry.id === option?.id,
                        );
                        updateDoctorRecommendation(index, {
                          doctorId: doctor?.id ?? "",
                          doctorName: doctor?.name ?? "",
                          specialityName: doctor?.specialityName ?? "",
                          profileImageUrl: doctor?.profileImageUrl ?? "",
                        });
                      }}
                    />
                  </Field>
                </div>
                <Field label="Priority">
                  <input
                    type="number"
                    min="0"
                    value={item.priority}
                    onChange={(event) =>
                      updateDoctorRecommendation(index, {
                        priority: Number(event.target.value),
                      })
                    }
                    className={fieldClass}
                  />
                </Field>
                <label className="flex items-center gap-2 self-end pb-1 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={item.isActive}
                    onChange={(event) =>
                      updateDoctorRecommendation(index, {
                        isActive: event.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Active
                </label>
                <div className="md:col-span-3">
                  <Field label="Reason">
                    <textarea
                      value={item.reason ?? ""}
                      onChange={(event) =>
                        updateDoctorRecommendation(index, {
                          reason: event.target.value,
                        })
                      }
                      rows={2}
                      className={textareaClass}
                      placeholder="Why this doctor is recommended"
                    />
                  </Field>
                </div>
              </div>
            </RepeatableCard>
          ))}
          <AddButton onClick={addDoctorRecommendation}>Add doctor</AddButton>
        </div>
      </FormSection>

      <FormSection
        title="Hospital recommendations"
        description="Attach healthcare facilities from the Facilities list."
        icon={<Building2 size={18} />}
      >
        <div className="space-y-4">
          {form.hospitalRecommendations.map((item, index) => (
            <RepeatableCard
              key={`hospital-${index}`}
              title={item.hospitalName || `Facility ${index + 1}`}
              onRemove={() =>
                updateField(
                  "hospitalRecommendations",
                  form.hospitalRecommendations.filter(
                    (_, itemIndex) => itemIndex !== index,
                  ),
                )
              }
            >
              <div className="grid gap-5 md:grid-cols-3">
                <div className="md:col-span-3">
                  <Field label="Healthcare facility" required>
                    <RecommendationEntitySelect
                      value={item.hospitalId}
                      loading={listsLoading}
                      placeholder="Select a healthcare facility"
                      searchPlaceholder="Search facilities by name or city..."
                      excludeIds={form.hospitalRecommendations.map(
                        (recommendation) => recommendation.hospitalId,
                      )}
                      options={facilities.map((facility) => ({
                        id: facility.id,
                        title: facility.name,
                        subtitle: [facility.typeName || facility.type, facility.city]
                          .filter(Boolean)
                          .join(" · "),
                        imageUrl: facility.logoUrl || facility.coverImageUrl,
                      }))}
                      onChange={(option) => {
                        const facility = facilities.find(
                          (entry) => entry.id === option?.id,
                        );
                        updateHospitalRecommendation(index, {
                          hospitalId: facility?.id ?? "",
                          hospitalName: facility?.name ?? "",
                          city: facility?.city ?? "",
                          typeName:
                            facility?.typeName || facility?.type || "",
                        });
                      }}
                    />
                  </Field>
                </div>
                <Field label="Priority">
                  <input
                    type="number"
                    min="0"
                    value={item.priority}
                    onChange={(event) =>
                      updateHospitalRecommendation(index, {
                        priority: Number(event.target.value),
                      })
                    }
                    className={fieldClass}
                  />
                </Field>
                <label className="flex items-center gap-2 self-end pb-1 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={item.isActive}
                    onChange={(event) =>
                      updateHospitalRecommendation(index, {
                        isActive: event.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Active
                </label>
                <div className="md:col-span-3">
                  <Field label="Reason">
                    <textarea
                      value={item.reason ?? ""}
                      onChange={(event) =>
                        updateHospitalRecommendation(index, {
                          reason: event.target.value,
                        })
                      }
                      rows={2}
                      className={textareaClass}
                      placeholder="Why this facility is recommended"
                    />
                  </Field>
                </div>
              </div>
            </RepeatableCard>
          ))}
          <AddButton onClick={addHospitalRecommendation}>Add facility</AddButton>
        </div>
      </FormSection>

      <FormSection
        title="Affiliate products"
        description="Kits and supplies users may need to buy."
        icon={<ShoppingBag size={18} />}
      >
        <div className="space-y-4">
          {form.products.map((product, index) => (
            <RepeatableCard
              key={product.id}
              title={`Product ${index + 1}`}
              onRemove={() =>
                updateField(
                  "products",
                  form.products.filter((_, itemIndex) => itemIndex !== index),
                )
              }
            >
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Product name">
                  <input
                    value={product.name}
                    onChange={(event) =>
                      updateProduct(index, "name", event.target.value)
                    }
                    className={fieldClass}
                    placeholder="First aid kit"
                  />
                </Field>
                <Field label="Price">
                  <input
                    type="number"
                    min="0"
                    value={product.price ?? ""}
                    onChange={(event) =>
                      updateProduct(
                        index,
                        "price",
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                      )
                    }
                    className={fieldClass}
                  />
                </Field>
                <div className="md:col-span-2">
                  <EquipmentImageUpload
                    value={product.imageUrl ?? ""}
                    label="Product image"
                    description="Paste a URL or upload from this device."
                    folder="first-aid-products"
                    disabled={saving}
                    onChange={(value) =>
                      updateProduct(index, "imageUrl", value)
                    }
                  />
                </div>
                <Field label="Product URL">
                  <input
                    value={product.productUrl ?? ""}
                    onChange={(event) =>
                      updateProduct(index, "productUrl", event.target.value)
                    }
                    className={fieldClass}
                    placeholder="https://..."
                  />
                </Field>
                <Field label="Affiliate URL">
                  <input
                    value={product.affiliateUrl ?? ""}
                    onChange={(event) =>
                      updateProduct(index, "affiliateUrl", event.target.value)
                    }
                    className={fieldClass}
                    placeholder="https://..."
                  />
                </Field>
                <Field label="Affiliate label">
                  <input
                    value={product.affiliateLabel ?? ""}
                    onChange={(event) =>
                      updateProduct(index, "affiliateLabel", event.target.value)
                    }
                    className={fieldClass}
                    placeholder="Buy now"
                  />
                </Field>
                <Field label="Priority">
                  <input
                    type="number"
                    min="0"
                    value={product.priority}
                    onChange={(event) =>
                      updateProduct(index, "priority", Number(event.target.value))
                    }
                    className={fieldClass}
                  />
                </Field>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 md:col-span-2">
                  <input
                    type="checkbox"
                    checked={product.isActive}
                    onChange={(event) =>
                      updateProduct(index, "isActive", event.target.checked)
                    }
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Active
                </label>
                <div className="md:col-span-2">
                  <Field label="Description">
                    <textarea
                      value={product.description ?? ""}
                      onChange={(event) =>
                        updateProduct(index, "description", event.target.value)
                      }
                      rows={3}
                      className={textareaClass}
                    />
                  </Field>
                </div>
              </div>
            </RepeatableCard>
          ))}
          <AddButton onClick={addProduct}>Add affiliate product</AddButton>
        </div>
      </FormSection>

      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">Publishing</h2>
        <p className="mt-1 text-sm text-slate-500">
          Control whether this guide is live and featured.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => updateField("isActive", event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300"
            />
            <span>
              <span className="block text-sm font-semibold text-slate-800">
                Active
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Users can see this guide.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(event) =>
                updateField("isFeatured", event.target.checked)
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300"
            />
            <span>
              <span className="block text-sm font-semibold text-slate-800">
                Featured
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Highlight this guide in featured sections.
              </span>
            </span>
          </label>
        </div>
      </section>

      <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <Link
          href="/first-aid"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft size={17} />
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving
            ? "Saving..."
            : isEdit
              ? "Save changes"
              : "Create first aid"}
        </button>
      </div>
    </form>
  );
}

function FormSection({
  title,
  description,
  icon,
  tone = "default",
  children,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  tone?: "default" | "danger" | "warning";
  children: ReactNode;
}) {
  const border =
    tone === "danger"
      ? "border-red-100"
      : tone === "warning"
        ? "border-amber-200"
        : "border-slate-200";

  return (
    <section className={`rounded-2xl border ${border} bg-white p-5 shadow-sm sm:p-6`}>
      <div className="mb-6 flex items-start gap-3">
        {icon ? (
          <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            {icon}
          </div>
        ) : null}
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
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
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : null}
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
        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
        >
          <Trash2 size={16} />
        </button>
      </div>
      {children}
    </div>
  );
}

function RepeatableList({
  items,
  placeholder,
  addLabel,
  onAdd,
  onChange,
  onRemove,
}: {
  items: string[];
  placeholder: string;
  addLabel: string;
  onAdd: () => void;
  onChange: (index: number, value: string) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={`${placeholder}-${index}`} className="flex gap-2">
          <input
            value={item}
            onChange={(event) => onChange(index, event.target.value)}
            placeholder={placeholder}
            className={`${fieldClass} flex-1`}
          />
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-100 text-red-500 hover:bg-red-50"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      <AddButton onClick={onAdd}>{addLabel}</AddButton>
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
