'use client';

import {
  Eye,
  Edit3,
  Trash2,
  Power,
  PowerOff,
  PackageOpen,
} from 'lucide-react';

import type {
  MedicalEquipment,
} from '../types/medical-equipment';

import { PublicationStatusBadge } from '@/components/common/publication-status-badge';

import { StatusActionButton } from '@/components/common/status-action-button';

type Props = {
  equipment: MedicalEquipment[];

  loading?: boolean;

  actionLoadingId:
    | string
    | null;

  onView: (
    equipment: MedicalEquipment,
  ) => void;

  onEdit: (
    equipment: MedicalEquipment,
  ) => void;

  onDelete: (
    equipment: MedicalEquipment,
  ) => void;

  onToggleStatus: (
    equipment: MedicalEquipment,
  ) => void;
};

export function EquipmentTable({
  equipment,
  loading = false,
  actionLoadingId,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
}: Props) {
  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <EquipmentTableSkeleton />
    );
  }

  // ==========================================================
  // EMPTY
  // ==========================================================

  if (
    equipment.length === 0
  ) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
        <PackageOpen
          size={44}
          className="mx-auto text-slate-300"
        />

        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          No medical equipment
          found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Try changing your
          search or filters.
        </p>
      </div>
    );
  }

  // ==========================================================
  // TABLE
  // ==========================================================

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px]">

          {/* ================================================== */}
          {/* HEADER */}
          {/* ================================================== */}

          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Equipment
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Brand
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Category
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Visibility
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Views
              </th>

              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Actions
              </th>

            </tr>
          </thead>

          {/* ================================================== */}
          {/* BODY */}
          {/* ================================================== */}

          <tbody className="divide-y divide-slate-100">

            {equipment.map(
              (item) => {
                const isActionLoading =
                  actionLoadingId ===
                  item.id;

                return (
                  <tr
                    key={item.id}
                    className="transition hover:bg-slate-50"
                  >

                    {/* ================================================== */}
                    {/* EQUIPMENT */}
                    {/* ================================================== */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <EquipmentImage
                          imageUrl={
                            item.imageUrl
                          }
                          name={
                            item.name
                          }
                        />

                        <div className="min-w-0 max-w-[300px]">
                          <button
                            type="button"
                            onClick={() =>
                              onView(
                                item,
                              )
                            }
                            className="block max-w-full truncate text-left text-sm font-semibold text-slate-900 hover:text-blue-600"
                          >
                            {item.name ||
                              'Unnamed Equipment'}
                          </button>

                          <p className="mt-0.5 truncate text-xs text-slate-400">
                            {item.id}
                          </p>
                        </div>

                      </div>
                    </td>

                    {/* ================================================== */}
                    {/* BRAND */}
                    {/* ================================================== */}

                    <td className="px-5 py-4">
                      <span className="text-sm text-slate-700">
                        {item.brand ||
                          '—'}
                      </span>
                    </td>

                    {/* ================================================== */}
                    {/* CATEGORY */}
                    {/* ================================================== */}

                    <td className="px-5 py-4">
                      <span className="inline-flex max-w-[160px] truncate rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {item.category ||
                          'Uncategorized'}
                      </span>
                    </td>

                    {/* ================================================== */}
                    {/* STATUS */}
                    {/* ================================================== */}

                    <td className="px-5 py-4">
                      <PublicationStatusBadge
                        isActive={item.isActive}
                        publishedAt={(item as unknown as Record<string, unknown>)?.publishedAt as string}
                      />
                    </td>

                    {/* ================================================== */}
                    {/* VISIBILITY */}
                    {/* ================================================== */}

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">

                        {item.isFeatured && (
                          <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            Featured
                          </span>
                        )}

                        {item.isSponsored && (
                          <span className="inline-flex rounded-full bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700">
                            Sponsored
                          </span>
                        )}

                        {!item.isFeatured &&
                          !item.isSponsored && (
                            <span className="text-xs text-slate-400">
                              —
                            </span>
                          )}

                      </div>
                    </td>

                    {/* ================================================== */}
                    {/* VIEWS */}
                    {/* ================================================== */}

                    <td className="px-5 py-4">
                      <span className="text-sm font-medium text-slate-700">
                        {formatNumber(
                          item.viewCount,
                        )}
                      </span>
                    </td>

                    {/* ================================================== */}
                    {/* ACTIONS */}
                    {/* ================================================== */}

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">

                        {/* VIEW */}

                        <ActionButton
                          title="View equipment"
                          onClick={() =>
                            onView(
                              item,
                            )
                          }
                        >
                          <Eye
                            size={16}
                          />
                        </ActionButton>

                        {/* EDIT */}

                        <ActionButton
                          title="Edit equipment"
                          onClick={() =>
                            onEdit(
                              item,
                            )
                          }
                        >
                          <Edit3
                            size={16}
                          />
                        </ActionButton>

                        {/* STATUS */}

                        <StatusActionButton
                          kind="active"
                          isOn={item.isActive}
                          appearance="icon"
                          title={
                            item.isActive
                              ? 'Deactivate equipment'
                              : 'Activate equipment'
                          }
                          disabled={isActionLoading}
                          onClick={() => onToggleStatus(item)}
                        >
                          {item.isActive ? (
                            <PowerOff size={16} />
                          ) : (
                            <Power size={16} />
                          )}
                        </StatusActionButton>

                        {/* DELETE */}

                        <ActionButton
                          title="Delete equipment"
                          danger
                          disabled={
                            isActionLoading
                          }
                          onClick={() =>
                            onDelete(
                              item,
                            )
                          }
                        >
                          <Trash2
                            size={16}
                          />
                        </ActionButton>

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
// IMAGE
// ============================================================

function EquipmentImage({
  imageUrl,
  name,
}: {
  imageUrl?:
    | string
    | null;

  name: string;
}) {
  const hasImage =
    Boolean(
      imageUrl?.trim(),
    );

  if (!hasImage) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <PackageOpen
          size={22}
        />
      </div>
    );
  }

  return (
    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <img
        src={imageUrl!}
        alt={name}
        className="h-full w-full object-cover"
        onError={(
          event,
        ) => {
          event.currentTarget.style.display =
            'none';
        }}
      />
    </div>
  );
}

// ============================================================
// ACTION BUTTON
// ============================================================

function ActionButton({
  children,
  title,
  onClick,
  disabled = false,
  danger = false,
}: {
  children: React.ReactNode;

  title: string;

  onClick: () => void;

  disabled?: boolean;

  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={
        danger
          ? 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40'
          : 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40'
      }
    >
      {children}
    </button>
  );
}

// ============================================================
// NUMBER FORMAT
// ============================================================

function formatNumber(
  value: number,
) {
  return new Intl.NumberFormat(
    'en-IN',
  ).format(
    Number(value) || 0,
  );
}

// ============================================================
// TABLE SKELETON
// ============================================================

function EquipmentTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="space-y-0">

        {Array.from({
          length: 8,
        }).map(
          (_, index) => (
            <div
              key={index}
              className="flex animate-pulse items-center gap-5 border-b border-slate-100 px-5 py-5"
            >
              <div className="h-12 w-12 shrink-0 rounded-xl bg-slate-100" />

              <div className="w-[260px] space-y-2">
                <div className="h-3 w-44 rounded bg-slate-100" />

                <div className="h-2.5 w-28 rounded bg-slate-100" />
              </div>

              <div className="h-3 w-28 rounded bg-slate-100" />

              <div className="h-6 w-24 rounded-full bg-slate-100" />

              <div className="h-6 w-24 rounded-full bg-slate-100" />

              <div className="h-3 w-12 rounded bg-slate-100" />

              <div className="ml-auto flex gap-2">
                <div className="h-9 w-9 rounded-lg bg-slate-100" />

                <div className="h-9 w-9 rounded-lg bg-slate-100" />

                <div className="h-9 w-9 rounded-lg bg-slate-100" />

                <div className="h-9 w-9 rounded-lg bg-slate-100" />
              </div>
            </div>
          ),
        )}

      </div>
    </div>
  );
}