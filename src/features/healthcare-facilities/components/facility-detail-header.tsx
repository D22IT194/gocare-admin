'use client';

import Link from 'next/link';

import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  MapPin,
  Pencil,
  Power,
  Star,
  Trash2,
} from 'lucide-react';

import { useRouter } from 'next/navigation';

import { getFacilityTypeLabel } from '../types/healthcare-facility';

import type { HealthcareFacility } from '../types/healthcare-facility';

import { FacilityStatusBadge } from './facility-status-badge';
import { StatusActionButton } from '@/components/common/status-action-button';

type Props = {
  facility: HealthcareFacility;
  busy?: boolean;
  onToggleStatus?: () => void;
  onToggleFeatured?: () => void;
  onDelete?: () => void;
};

export function FacilityDetailHeader({
  facility,
  busy = false,
  onToggleStatus,
  onToggleFeatured,
  onDelete,
}: Props) {
  const router = useRouter();

  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={() => router.push('/healthcare/facilities')}
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft size={17} />
        Back to Facilities
      </button>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-40 bg-gradient-to-r from-blue-600 via-indigo-500 to-sky-500">
          {facility.coverImageUrl && (
            <img
              src={facility.coverImageUrl}
              alt={facility.name}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent" />
        </div>

        <div className="relative px-5 pb-5 sm:px-6">
          <div className="-mt-12 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-end gap-4">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                {facility.logoUrl ? (
                  <img
                    src={facility.logoUrl}
                    alt={facility.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Building2 size={34} className="text-blue-500" />
                )}
              </div>

              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900">
                    {facility.name}
                  </h1>
                  {facility.isVerified && (
                    <BadgeCheck size={22} className="text-blue-600" />
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {getFacilityTypeLabel(facility.type, facility.typeName)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={14} />
                    {facility.city}
                  </span>
                  <FacilityStatusBadge active={facility.isActive} />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pb-1">
              <Link
                href={`/healthcare/facilities/${facility.id}/departments`}
                className="inline-flex h-10 items-center rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Departments
              </Link>

              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  router.push(`/healthcare/facilities/${facility.id}/edit`)
                }
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <Pencil size={16} />
                Edit
              </button>

              <StatusActionButton
                kind="active"
                isOn={facility.isActive}
                disabled={busy}
                onClick={onToggleStatus}
              >
                <Power size={16} />
                {facility.isActive ? 'Deactivate' : 'Activate'}
              </StatusActionButton>

              <StatusActionButton
                kind="featured"
                isOn={facility.isFeatured}
                disabled={busy}
                onClick={onToggleFeatured}
              >
                <Star size={16} />
                {facility.isFeatured ? 'Unfeature' : 'Feature'}
              </StatusActionButton>

              <button
                type="button"
                disabled={busy}
                onClick={onDelete}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {facility.isVerified && <Chip label="Verified" />}
            {facility.isFeatured && <Chip label="Featured" />}
            {facility.isSponsored && <Chip label="Sponsored" />}
            {facility.isEmergencyAvailable && (
              <Chip label="Emergency available" />
            )}
            {facility.isOpen24Hours && <Chip label="Open 24 hours" />}
          </div>
        </div>
      </div>
    </div>
  );
}

function Chip({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
      {label}
    </span>
  );
}
