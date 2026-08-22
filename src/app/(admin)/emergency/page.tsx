"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Siren } from "lucide-react";
import { toast } from "sonner";

import { useDialog } from "@/components/providers/dialog-provider";
import { EmergencyTable } from "@/features/emergency/components/emergency-table";
import { EmergencyFilters } from "@/features/emergency/components/emergency-filters";
import { useEmergency } from "@/features/emergency/hooks/use-emergency";
import { useEmergencyCategories } from "@/features/emergency/categories/hooks/use-emergency-categories";
import {
  activateEmergency,
  deactivateEmergency,
  deleteEmergency,
} from "@/features/emergency/services/emergency-service";
import type { EmergencyContact } from "@/features/emergency/types/emergency";

export default function EmergencyPage() {
  const router = useRouter();
  const { alert, confirm } = useDialog();

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [active, setActive] = useState("");
  const [featured, setFeatured] = useState("");
  const [available24x7, setAvailable24x7] = useState("");

  const { categories } = useEmergencyCategories();

  const { contacts, loading, reload } = useEmergency({
    search: search.trim() || undefined,
    categoryId: categoryId || undefined,
    active: (active as any) || undefined,
    featured: featured === "" ? undefined : featured === "true",
    available24x7: available24x7 === "" ? undefined : available24x7 === "true",
  });

  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const clearFilters = () => {
    setSearch("");
    setCategoryId("");
    setActive("");
    setFeatured("");
    setAvailable24x7("");
  };

  async function handleToggleStatus(emergency: EmergencyContact) {
    try {
      setActionLoadingId(emergency.id);

      if (emergency.isActive) {
        await deactivateEmergency(emergency.id);
        toast.success("Emergency contact deactivated.");
      } else {
        await activateEmergency(emergency.id);
        toast.success("Emergency contact activated.");
      }

      await reload();
    } catch (error) {
      console.error("Failed to update emergency status:", error);
      const msg =
        error instanceof Error
          ? error.message
          : "Unable to update emergency contact.";
      toast.error(msg);
      await alert({
        title: "Unable to update contact",
        description: msg,
        variant: "danger",
      });
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleDelete(contact: EmergencyContact) {
    const confirmed = await confirm({
      title: "Delete emergency contact",
      description: `Delete "${contact.name}"? This cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(contact.id);
      await deleteEmergency(contact.id);
      toast.success("Emergency contact deleted.");
      await reload();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete emergency contact.",
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Siren size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Emergency Contacts
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage emergency services and important contact numbers.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => router.push("/emergency/categories")}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => router.push("/emergency/new")}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
            >
              <Plus size={17} />
              Add contact
            </button>
          </div>
        </div>

        {/* FILTERS */}
        <div className="mb-6">
          <EmergencyFilters
            search={search}
            categoryId={categoryId}
            active={active}
            featured={featured}
            available24x7={available24x7}
            categories={categories ?? []}
            onSearchChange={setSearch}
            onCategoryChange={setCategoryId}
            onActiveChange={setActive}
            onFeaturedChange={setFeatured}
            onAvailable24x7Change={setAvailable24x7}
            onClear={clearFilters}
          />
        </div>

        <EmergencyTable
          contacts={contacts}
          loading={loading}
          actionLoadingId={actionLoadingId}
          onToggleStatus={handleToggleStatus}
          onDelete={(contact) => {
            void handleDelete(contact);
          }}
        />
      </div>
    </div>
  );
}
