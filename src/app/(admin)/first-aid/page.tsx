"use client";

import {
  Plus,
  RefreshCw,
  Pencil,
  Eye,
  Power,
  FolderTree,
  Trash2,
} from "lucide-react";

import Link from "next/link";

import { Skeleton } from "@/components/common/skeleton";

import {
  useEffect,
  useState,
} from "react";

import {
  getFirstAidList,
  activateFirstAid,
  deactivateFirstAid,
  deleteFirstAid,
} from "@/features/first-aid/services/first-aid-service";

import { useDialog } from "@/components/providers/dialog-provider";
import { toast } from "sonner";
import { StatusActionButton } from "@/components/common/status-action-button";
import { PublicationStatusBadge } from "@/components/common/publication-status-badge";

import type {
  FirstAid,
} from "@/features/first-aid/types/first-aid";

export default function FirstAidPage() {
  const { confirm, alert } = useDialog();
  const [
    firstAid,
    setFirstAid,
  ] = useState<FirstAid[]>(
    [],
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

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    total,
    setTotal,
  ] = useState(0);

  const [
    totalPages,
    setTotalPages,
  ] = useState(0);

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    active,
    setActive,
  ] = useState("");

  const [
    featured,
    setFeatured,
  ] = useState(false);

  const [
    actionLoadingId,
    setActionLoadingId,
  ] = useState<
    string | null
  >(null);

  // ==========================================================
  // LOAD
  // ==========================================================

  async function loadFirstAid() {
    try {
      setLoading(true);
      setError(null);

      const response =
        await getFirstAidList({
          search:
            search.trim() ||
            undefined,

          active:
            active === ""
              ? undefined
              : active === "true",

          featured:
            featured
              ? true
              : undefined,

          page,
        });

      setFirstAid(
        response.items,
      );

      setTotal(
        response.total,
      );

      setTotalPages(
        response.totalPages,
      );
    } catch (error) {
      console.error(
        "Failed to load first aid:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load first aid.",
      );

      setFirstAid([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFirstAid();
  }, [
    page,
    search,
    active,
    featured,
  ]);

  // ==========================================================
  // STATUS
  // ==========================================================

  async function handleToggleStatus(
    item: FirstAid,
  ) {
    const confirmed = await confirm({
      title: item.isActive ? "Deactivate first aid" : "Activate first aid",
      description: item.isActive
        ? `Deactivate "${item.title}"?`
        : `Activate "${item.title}"?`,
      confirmLabel: item.isActive ? "Deactivate" : "Activate",
      variant: item.isActive ? "danger" : "warning",
    });

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(
        item.id,
      );

      if (item.isActive) {
        await deactivateFirstAid(
          item.id,
        );
      } else {
        await activateFirstAid(
          item.id,
        );
      }

      toast.success(item.isActive ? "First aid guide deactivated." : "First aid guide activated.");
      await loadFirstAid();
    } catch (error) {
      console.error(
        "Failed to update first aid:",
        error,
      );

      const msg =
        error instanceof Error
          ? error.message
          : "Unable to update status.";
      setError(msg);
      toast.error(msg);
    } finally {
      setActionLoadingId(
        null,
      );
    }
  }

  async function handleDelete(item: FirstAid) {
    const confirmed = await confirm({
      title: "Delete first aid",
      description: `Delete "${item.title}"? This cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(item.id);
      await deleteFirstAid(item.id);
      toast.success("First aid guide deleted successfully.");
      await loadFirstAid();
    } catch (deleteError) {
      console.error("Failed to delete first aid:", deleteError);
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
      setActionLoadingId(null);
    }
  }

  // ==========================================================
  // CLEAR
  // ==========================================================

  function clearFilters() {
    setSearch("");
    setActive("");
    setFeatured(false);
    setPage(1);
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              First Aid
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage first aid guides,
              instructions, media and
              recommendations.
            </p>
          </div>

          <div className="flex gap-2">

            <button
              type="button"
              onClick={
                loadFirstAid
              }
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  loading
                    ? "animate-spin"
                    : ""
                }
              />

              Refresh
            </button>




                <Link
      href="/first-aid/categories"
      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-blue-600"
    >
      <FolderTree size={17} />

      Categories
    </Link>


            <Link
              href="/first-aid/new"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <Plus size={17} />

              Add First Aid
            </Link>

          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* FILTERS */}

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

          <div className="grid gap-3 md:grid-cols-3">

            <input
              value={search}
              onChange={(
                event,
              ) => {
                setSearch(
                  event.target.value,
                );

                setPage(1);
              }}
              placeholder="Search first aid..."
              className="input"
            />

            <select
              value={active}
              onChange={(
                event,
              ) => {
                setActive(
                  event.target.value,
                );

                setPage(1);
              }}
              className="input bg-white"
            >
              <option value="">All statuses</option>
              <option value="published">Published (Live)</option>
              <option value="scheduled">Scheduled (Future)</option>
              <option value="draft">Draft (Unpublished)</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>

            <div className="flex items-center justify-between gap-3">

              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={
                    featured
                  }
                  onChange={(
                    event,
                  ) => {
                    setFeatured(
                      event.target
                        .checked,
                    );

                    setPage(1);
                  }}
                  className="h-4 w-4"
                />

                Featured
              </label>

              <button
                type="button"
                onClick={
                  clearFilters
                }
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Clear
              </button>

            </div>

          </div>
        </div>

        {/* COUNT */}

        <div className="mb-3 mt-5 text-sm text-slate-500">
          {loading ? (
            <Skeleton className="h-4 w-40" />
          ) : (
            `${total} first aid ${
                total === 1
                  ? "guide"
                  : "guides"
              } found`
          )}
        </div>

        {/* TABLE */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="overflow-x-auto">

            <table className="w-full min-w-[900px]">

              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left">

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    First Aid
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Category
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Steps
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Status
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Featured
                  </th>

                  <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>

                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <tr key={index}>
                      <td className="px-5 py-4" colSpan={6}>
                        <div className="flex items-center gap-4">
                          <Skeleton className="h-11 w-11 rounded-xl" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-3.5 w-2/5" />
                            <Skeleton className="h-3 w-1/4" />
                          </div>
                          <Skeleton className="h-8 w-20" />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : firstAid.length ===
                  0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No first aid guides
                      found.
                    </td>
                  </tr>
                ) : (
                  firstAid.map(
                    (item) => (
                      <tr
                        key={
                          item.id
                        }
                        className="hover:bg-slate-50"
                      >

                        {/* TITLE */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">

                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-50 text-xl">

                              {item.imageUrl ? (
                                <img
                                  src={
                                    item.imageUrl
                                  }
                                  alt={
                                    item.title
                                  }
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                item.icon ||
                                "🩹"
                              )}

                            </div>

                            <div>
                              <p className="font-semibold text-slate-900">
                                {
                                  item.title
                                }
                              </p>

                              <p className="text-xs text-slate-500">
                                /{
                                  item.slug
                                }
                              </p>
                            </div>

                          </div>

                        </td>

                        {/* CATEGORY */}

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {
                            item.category
                          }
                        </td>

                        {/* STEPS */}

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {
                            item.steps
                              ?.length ??
                            0
                          }
                        </td>

                        {/* STATUS */}

                        <td className="px-5 py-4">
                          <PublicationStatusBadge
                            isActive={item.isActive}
                            publishedAt={item.publishedAt}
                          />
                        </td>

                        {/* FEATURED */}

                        <td className="px-5 py-4">

                          {item.isFeatured ? (
                            <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                              Featured
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">
                              —
                            </span>
                          )}

                        </td>

                        {/* ACTIONS */}

                        <td className="px-5 py-4">

                          <div className="flex flex-wrap justify-end gap-2">

                            <Link
                              href={`/first-aid/${item.id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Eye size={14} />
                              View
                            </Link>

                            <Link
                              href={`/first-aid/${item.id}/edit`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Pencil size={14} />
                              Edit
                            </Link>

                            <StatusActionButton
                              kind="active"
                              isOn={item.isActive}
                              appearance="chip"
                              disabled={actionLoadingId === item.id}
                              onClick={() => handleToggleStatus(item)}
                            >
                              <Power size={14} />
                              {item.isActive ? "Deactivate" : "Activate"}
                            </StatusActionButton>

                            <button
                              type="button"
                              disabled={actionLoadingId === item.id}
                              onClick={() => void handleDelete(item)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>

                          </div>

                        </td>

                      </tr>
                    ),
                  )
                )}

              </tbody>

            </table>

          </div>
        </div>

        {/* PAGINATION */}

        {!loading &&
          total > 0 && (
            <div className="mt-5 flex items-center justify-between">

              <p className="text-sm text-slate-500">
                Page{" "}
                {page}{" "}
                of{" "}
                {totalPages}
              </p>

              <div className="flex gap-2">

                <button
                  type="button"
                  disabled={
                    page <= 1
                  }
                  onClick={() =>
                    setPage(
                      (value) =>
                        value - 1,
                    )
                  }
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    page >=
                    totalPages
                  }
                  onClick={() =>
                    setPage(
                      (value) =>
                        value + 1,
                    )
                  }
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
                >
                  Next
                </button>

              </div>

            </div>
          )}

      </div>
    </div>
  );
}