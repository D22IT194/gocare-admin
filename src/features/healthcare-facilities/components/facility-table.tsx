'use client';

import {
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  MapPin,
  Pencil,
  Power,
  ShieldCheck,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';

import { StatusActionButton } from '@/components/common/status-action-button';

import type { HealthcareFacility } from '../types/healthcare-facility';

import { FacilityStatusBadge } from './facility-status-badge';

import { FacilityTypeBadge } from './facility-type-badge';

type Props = {
  facilities: HealthcareFacility[];
  loading?: boolean;
  onView: (facility: HealthcareFacility) => void;
  onEdit: (facility: HealthcareFacility) => void;
  onToggleStatus: (facility: HealthcareFacility) => void;
  onToggleVerification: (facility: HealthcareFacility) => void;
  onToggleFeatured: (facility: HealthcareFacility) => void;
  onToggleSponsored: (facility: HealthcareFacility) => void;
  onDelete: (facility: HealthcareFacility) => void;
};

export function FacilityTable({
  facilities,
  loading = false,
  onView,
  onEdit,
  onToggleStatus,
  onToggleVerification,
  onToggleFeatured,
  onToggleSponsored,
  onDelete,
}: Props) {
  return (
    <div className="space-y-4">
      {facilities.map((facility) => (
        <article
          key={facility.id}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="p-5">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                {facility.logoUrl ? (
                  <img
                    src={facility.logoUrl}
                    alt={facility.name}
                    className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Building2 size={26} />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onView(facility)}
                      className="text-left text-lg font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {facility.name}
                    </button>

                    <FacilityTypeBadge
                      type={facility.type}
                      typeName={facility.typeName}
                    />
                  </div>

                  <p className="mt-1 text-sm text-slate-500">{facility.phone}</p>

                  <div className="mt-1.5 flex items-center gap-1 text-xs text-slate-400">
                    <Star size={12} className="fill-current" />
                    {facility.rating.toFixed(1)}
                    <span>({facility.reviewCount})</span>
                  </div>
                </div>
              </div>

              <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Location
                  </p>
                  <div className="mt-1.5 flex items-start gap-1.5">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800">
                        {facility.city}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-500">
                        {facility.address}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Healthcare
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {Number(facility.doctorCount ?? 0)}
                    </span>{' '}
                    Doctors
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {Number(facility.departmentCount ?? 0)}
                    </span>{' '}
                    Departments
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Status
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <FacilityStatusBadge
                      active={facility.isActive}
                      publishedAt={
                        (facility as unknown as Record<string, unknown>)?.publishedAt as string
                      }
                    />

                    {facility.isVerified && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600">
                        <CheckCircle2 size={13} />
                        Verified
                      </span>
                    )}

                    {facility.isEmergencyAvailable && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
                        <Clock3 size={13} />
                        Emergency
                      </span>
                    )}

                    {facility.isFeatured && (
                      <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700">
                        Featured
                      </span>
                    )}

                    {facility.isSponsored && (
                      <span className="rounded-full bg-violet-50 px-2 py-1 text-[11px] font-semibold text-violet-700">
                        Sponsored
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-3 sm:px-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => onView(facility)}
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Eye size={14} />
                View
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => onEdit(facility)}
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Pencil size={14} />
                Edit
              </button>

              <StatusActionButton
                kind="active"
                isOn={facility.isActive}
                appearance="chip"
                disabled={loading}
                onClick={() => onToggleStatus(facility)}
              >
                <Power size={14} />
                {facility.isActive ? 'Deactivate' : 'Activate'}
              </StatusActionButton>

              <StatusActionButton
                kind="verified"
                isOn={facility.isVerified}
                appearance="chip"
                disabled={loading}
                onClick={() => onToggleVerification(facility)}
              >
                {facility.isVerified ? (
                  <XCircle size={14} />
                ) : (
                  <ShieldCheck size={14} />
                )}
                {facility.isVerified ? 'Unverify' : 'Verify'}
              </StatusActionButton>

              <StatusActionButton
                kind="featured"
                isOn={facility.isFeatured}
                appearance="chip"
                disabled={loading}
                onClick={() => onToggleFeatured(facility)}
              >
                <Star size={14} />
                {facility.isFeatured ? 'Unfeature' : 'Feature'}
              </StatusActionButton>

              <StatusActionButton
                kind="sponsored"
                isOn={facility.isSponsored}
                appearance="chip"
                disabled={loading}
                onClick={() => onToggleSponsored(facility)}
              >
                <CheckCircle2 size={14} />
                {facility.isSponsored ? 'Unsponsor' : 'Sponsor'}
              </StatusActionButton>

              <button
                type="button"
                disabled={loading}
                onClick={() => onDelete(facility)}
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
