"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Building2,
  Cross,
  ExternalLink,
  FileText,
  Loader2,
  Package,
  Pill,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";

import { adminFetch } from "@/lib/api/admin-fetch";
import {
  ATTACHMENT_TYPE_LABELS,
  ATTACHMENT_TYPES,
  type NotificationAttachment,
  type NotificationAttachmentType,
} from "../types/notification";

type Props = {
  value: NotificationAttachment | null | undefined;
  onChange: (value: NotificationAttachment | null) => void;
  disabled?: boolean;
};

type OptionItem = {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
};

export function NotificationAttachmentPicker({
  value,
  onChange,
  disabled = false,
}: Props) {
  const selectedType: NotificationAttachmentType = value?.type ?? "none";

  const [loadingItems, setLoadingItems] = useState(false);
  const [items, setItems] = useState<OptionItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string>(value?.id ?? "");

  // Fetch items whenever the attachment type changes (for database entity types)
  useEffect(() => {
    let mounted = true;

    async function loadItems() {
      if (
        selectedType === "none" ||
        selectedType === "app_update" ||
        selectedType === "custom_url"
      ) {
        if (mounted) setItems([]);
        return;
      }

      try {
        setLoadingItems(true);
        let endpoint = "";

        switch (selectedType) {
          case "blog":
            endpoint = "/api/admin/blogs";
            break;
          case "first_aid":
            endpoint = "/api/admin/first-aid";
            break;
          case "medicine":
            endpoint = "/api/admin/medicines";
            break;
          case "emergency_contact":
            endpoint = "/api/admin/emergency";
            break;
          case "medical_equipment":
            endpoint = "/api/admin/medical-equipment";
            break;
          case "doctor":
            endpoint = "/api/admin/doctors";
            break;
          case "healthcare_facility":
            endpoint = "/api/admin/healthcare-facilities";
            break;
        }

        if (!endpoint) return;

        const res = await adminFetch<{
          success: boolean;
          data: Record<string, unknown>[];
        }>(endpoint);

        if (!mounted) return;

        const rawList = Array.isArray(res?.data) ? res.data : [];
        const formatted: OptionItem[] = rawList.map((item) => {
          const id = String(item.id ?? "");
          const title = String(
            item.title ??
              item.name ??
              item.fullName ??
              item.equipmentName ??
              "Untitled",
          );
          const subtitle = String(
            item.category ??
              item.specialityName ??
              item.typeName ??
              item.phone ??
              item.brand ??
              "",
          );
          const imageUrl = String(
            item.imageUrl ??
              item.profileImageUrl ??
              (Array.isArray(item.imageUrls) ? item.imageUrls[0] : "") ??
              "",
          );

          return { id, title, subtitle, imageUrl };
        });

        setItems(formatted);
      } catch (err) {
        console.error("Failed to load attachment items:", err);
        if (mounted) setItems([]);
      } finally {
        if (mounted) setLoadingItems(false);
      }
    }

    void loadItems();

    return () => {
      mounted = false;
    };
  }, [selectedType]);

  const handleTypeChange = (newType: NotificationAttachmentType) => {
    if (newType === "none") {
      onChange(null);
      setSelectedItemId("");
      return;
    }

    onChange({
      type: newType,
      id: "",
      title: "",
      subtitle: "",
      imageUrl: "",
      url: "",
      version: "",
      actionText: getDefaultActionText(newType),
    });
    setSelectedItemId("");
  };

  const handleItemSelect = (id: string) => {
    setSelectedItemId(id);
    const chosen = items.find((it) => it.id === id);

    if (chosen) {
      onChange({
        type: selectedType,
        id: chosen.id,
        title: chosen.title,
        subtitle: chosen.subtitle || null,
        imageUrl: chosen.imageUrl || null,
        actionText: getDefaultActionText(selectedType),
      });
    } else {
      onChange({
        type: selectedType,
        id,
        title: value?.title ?? "",
        actionText: getDefaultActionText(selectedType),
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* ATTACHMENT TYPE SELECTOR */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Attached content / deep link
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {ATTACHMENT_TYPES.map((type) => {
            const isSelected = selectedType === type;
            const Icon = getAttachmentIcon(type);

            return (
              <button
                key={type}
                type="button"
                disabled={disabled}
                onClick={() => handleTypeChange(type)}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-center text-xs font-semibold transition ${
                  isSelected
                    ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <Icon
                  size={18}
                  className={isSelected ? "text-blue-600" : "text-slate-400"}
                />
                <span className="line-clamp-1">
                  {ATTACHMENT_TYPE_LABELS[type]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DYNAMIC ATTACHMENT DETAILS */}
      {selectedType !== "none" && (
        <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
              {ATTACHMENT_TYPE_LABELS[selectedType]} details
            </span>
            <button
              type="button"
              onClick={() => handleTypeChange("none")}
              className="text-xs font-medium text-slate-400 hover:text-red-600"
            >
              Remove attachment
            </button>
          </div>

          {/* DATABASE RECORD SELECTOR */}
          {selectedType !== "app_update" && selectedType !== "custom_url" ? (
            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Select {ATTACHMENT_TYPE_LABELS[selectedType]}
                </label>
                {loadingItems ? (
                  <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-500">
                    <Loader2 size={14} className="animate-spin text-blue-600" />
                    Loading available {ATTACHMENT_TYPE_LABELS[selectedType]}...
                  </div>
                ) : items.length > 0 ? (
                  <select
                    value={selectedItemId}
                    onChange={(e) => handleItemSelect(e.target.value)}
                    disabled={disabled}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">-- Choose from database --</option>
                    {items.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.title} {it.subtitle ? `(${it.subtitle})` : ""}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-xs text-amber-600">
                    No items found in the database. You can manually enter the ID below.
                  </p>
                )}
              </div>

              {/* MANUAL TITLE & ID OVERRIDES */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Target document ID
                  </label>
                  <input
                    value={value?.id ?? ""}
                    onChange={(e) =>
                      onChange({
                        ...value!,
                        id: e.target.value,
                      })
                    }
                    placeholder="Document ID in Firestore"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Display title / label
                  </label>
                  <input
                    value={value?.title ?? ""}
                    onChange={(e) =>
                      onChange({
                        ...value!,
                        title: e.target.value,
                      })
                    }
                    placeholder="Title shown on the notification"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* APP UPDATE SPECIFIC FIELDS */}
          {selectedType === "app_update" ? (
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Version number
                </label>
                <input
                  value={value?.version ?? ""}
                  onChange={(e) =>
                    onChange({
                      ...value!,
                      version: e.target.value,
                    })
                  }
                  placeholder="e.g. v2.4.0"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Store download URL
                </label>
                <input
                  type="url"
                  value={value?.url ?? ""}
                  onChange={(e) =>
                    onChange({
                      ...value!,
                      url: e.target.value,
                    })
                  }
                  placeholder="https://play.google.com/store/apps/details?id=com.gocare"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none focus:border-blue-500"
                />
              </div>
            </div>
          ) : null}

          {/* CUSTOM URL SPECIFIC FIELDS */}
          {selectedType === "custom_url" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Web URL
                </label>
                <input
                  type="url"
                  value={value?.url ?? ""}
                  onChange={(e) =>
                    onChange({
                      ...value!,
                      url: e.target.value,
                    })
                  }
                  placeholder="https://gocare.example.com/promo"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Button text
                </label>
                <input
                  value={value?.actionText ?? ""}
                  onChange={(e) =>
                    onChange({
                      ...value!,
                      actionText: e.target.value,
                    })
                  }
                  placeholder="e.g. Open Link / Learn More"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none focus:border-blue-500"
                />
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

function getAttachmentIcon(type: NotificationAttachmentType) {
  switch (type) {
    case "blog":
      return FileText;
    case "first_aid":
      return Cross;
    case "medicine":
      return Pill;
    case "emergency_contact":
      return AlertTriangle;
    case "medical_equipment":
      return Package;
    case "doctor":
      return Stethoscope;
    case "healthcare_facility":
      return Building2;
    case "app_update":
      return Sparkles;
    case "custom_url":
      return ExternalLink;
    default:
      return X;
  }
}

function getDefaultActionText(type: NotificationAttachmentType): string {
  switch (type) {
    case "blog":
      return "Read Article";
    case "first_aid":
      return "View Guide";
    case "medicine":
      return "View Medicine";
    case "emergency_contact":
      return "View Contact";
    case "medical_equipment":
      return "View Equipment";
    case "doctor":
      return "View Doctor";
    case "healthcare_facility":
      return "View Facility";
    case "app_update":
      return "Update App";
    case "custom_url":
      return "Open Link";
    default:
      return "View Details";
  }
}
