'use client';

import {
  Edit3,
  Eye,
  Power,
  Tags,
  Trash2,
} from 'lucide-react';

import type {
  EquipmentCategory,
} from '../types/equipment-category';

import {
  EquipmentCategoryStatusBadge,
} from './equipment-category-status-badge';

import { StatusActionButton } from '@/components/common/status-action-button';

type Props = {
  categories:
    EquipmentCategory[];

  loading: boolean;

  actionLoadingId:
    | string
    | null;

  onView: (
    category: EquipmentCategory,
  ) => void;

  onEdit: (
    category: EquipmentCategory,
  ) => void;

  onToggleStatus: (
    category: EquipmentCategory,
  ) => void;

  onDelete: (
    category: EquipmentCategory,
  ) => void;
};

export function EquipmentCategoryTable({
  categories,
  loading,
  actionLoadingId,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
}: Props) {
  if (
    !loading &&
    categories.length === 0
  ) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
        <Tags
          className="mx-auto text-slate-300"
          size={42}
        />

        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          No equipment categories
          found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Try changing your search
          or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Category
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Slug
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Description
              </th>

              <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                Order
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>

              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {categories.map(
              (category) => {
                const isActionLoading =
                  actionLoadingId ===
                  category.id;

                return (
                  <tr
                    key={
                      category.id
                    }
                    className="transition hover:bg-slate-50"
                  >
                    {/* CATEGORY */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <CategoryImage
                          imageUrl={
                            category.imageUrl
                          }
                          name={
                            category.name
                          }
                        />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {category.name}
                          </p>
                          {category.equipmentCount != null && (
                            <p className="mt-0.5 text-xs text-slate-400">
                              {category.equipmentCount} equipment
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* SLUG */}

                    <td className="px-5 py-4">
                      <code className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                        {
                          category.slug
                        }
                      </code>
                    </td>

                    {/* DESCRIPTION */}

                    <td className="max-w-[280px] px-5 py-4">
                      <p className="truncate text-sm text-slate-600">
                        {category.description ||
                          '—'}
                      </p>
                    </td>

                    {/* ORDER */}

                    <td className="px-5 py-4 text-center">
                      <span className="text-sm font-medium text-slate-700">
                        {
                          category.sortOrder
                        }
                      </span>
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4">
                      <EquipmentCategoryStatusBadge
                        status={
                          category.isActive
                        }
                      />
                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onView(
                              category,
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Eye
                            size={15}
                          />

                          View
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onEdit(
                              category,
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Edit3
                            size={15}
                          />

                          Edit
                        </button>

                        <StatusActionButton
                          kind="active"
                          isOn={category.isActive}
                          appearance="chip"
                          disabled={isActionLoading}
                          onClick={() => onToggleStatus(category)}
                        >
                          <Power
                            size={15}
                            className={isActionLoading ? 'animate-spin' : ''}
                          />
                          {category.isActive ? 'Deactivate' : 'Activate'}
                        </StatusActionButton>

                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={() => onDelete(category)}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              },
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================
// CATEGORY IMAGE
// ============================================================

function CategoryImage({
  imageUrl,
  name,
}: {
  imageUrl?:
    | string
    | null;

  name: string;
}) {
  if (
    imageUrl &&
    imageUrl.trim()
  ) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className="h-12 w-12 shrink-0 rounded-xl object-cover"
      />
    );
  }

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-600">
      {name
        .trim()
        .charAt(0)
        .toUpperCase() || 'C'}
    </div>
  );
}