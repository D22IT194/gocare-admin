'use client';

import {
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  CircleDollarSign,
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

import type { Doctor } from '../types/doctor';

import { DoctorStatusBadge } from './doctor-status-badge';

import { DoctorVerificationBadge } from './doctor-verification-badge';

type Props = {
  doctor: Doctor;
  loading?: boolean;
  onView: () => void;
  onEdit: () => void;
  onToggleStatus: () => void;
  onToggleVerification: () => void;
  onToggleFeatured: () => void;
  onToggleSponsored: () => void;
  onDelete: () => void;
};

export function DoctorCard({
  doctor,
  loading = false,
  onView,
  onEdit,
  onToggleStatus,
  onToggleVerification,
  onToggleFeatured,
  onToggleSponsored,
  onDelete,
}: Props) {
  const facilityCount = Array.isArray(doctor.facilityIds)
    ? doctor.facilityIds.length
    : 0;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex gap-3">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-blue-50">
            {doctor.profileImageUrl ? (
              <img
                src={doctor.profileImageUrl}
                alt={doctor.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <BriefcaseMedical size={18} className="text-blue-500" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <button type="button" onClick={onView} className="text-left">
              <h3 className="truncate text-sm font-bold text-slate-900 hover:text-blue-600">
                {doctor.name}
              </h3>
            </button>

            <p className="mt-0.5 truncate text-xs font-medium text-blue-600">
              {doctor.specialityName}
            </p>

            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <DoctorStatusBadge
                active={doctor.isActive}
                publishedAt={
                  (doctor as unknown as Record<string, unknown>)?.publishedAt as string
                }
              />
              <DoctorVerificationBadge verified={doctor.isVerified} />

              {doctor.isFeatured && (
                <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  Featured
                </span>
              )}

              {doctor.isSponsored && (
                <span className="inline-flex items-center rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-800">
                  Sponsored
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-slate-50 px-2.5 py-2">
            <p className="text-[10px] uppercase tracking-wide text-slate-400">
              Qualification
            </p>
            <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">
              {doctor.qualification || 'Not specified'}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 px-2.5 py-2">
            <p className="text-[10px] uppercase tracking-wide text-slate-400">
              Experience
            </p>
            <p className="mt-0.5 text-xs font-semibold text-slate-700">
              {doctor.experienceYears}{' '}
              {doctor.experienceYears === 1 ? 'year' : 'years'}
            </p>
          </div>
        </div>

        <div className="mt-2.5">
          <p className="truncate text-xs font-semibold text-slate-800">
            {doctor.clinicName || 'Clinic not specified'}
          </p>

          {doctor.clinicAddress && (
            <div className="mt-0.5 flex items-start gap-1 text-[11px] text-slate-500">
              <MapPin size={12} className="mt-0.5 shrink-0" />
              <span className="line-clamp-1">{doctor.clinicAddress}</span>
            </div>
          )}

          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <Building2 size={12} />
            {facilityCount > 0
              ? `${facilityCount} ${facilityCount === 1 ? 'facility' : 'facilities'}`
              : 'No facility assigned'}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
          <div className="flex items-center gap-1">
            <Star size={13} className="fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-slate-800">
              {doctor.rating.toFixed(1)}
            </span>
            <span className="text-[11px] text-slate-400">
              ({doctor.reviewCount})
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs font-semibold text-slate-700">
            <CircleDollarSign size={13} className="text-emerald-600" />
            ₹{doctor.consultationFee.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/80 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={loading}
            onClick={onView}
            className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Eye size={12} />
            View
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onEdit}
            className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Pencil size={12} />
            Edit
          </button>

          <StatusActionButton
            kind="active"
            isOn={doctor.isActive}
            appearance="chip"
            disabled={loading}
            onClick={onToggleStatus}
            className="!px-2 !py-1.5 !text-[11px]"
          >
            <Power size={12} />
            {doctor.isActive ? 'Deactivate' : 'Activate'}
          </StatusActionButton>

          <StatusActionButton
            kind="verified"
            isOn={doctor.isVerified}
            appearance="chip"
            disabled={loading}
            onClick={onToggleVerification}
            className="!px-2 !py-1.5 !text-[11px]"
          >
            {doctor.isVerified ? <XCircle size={12} /> : <ShieldCheck size={12} />}
            {doctor.isVerified ? 'Unverify' : 'Verify'}
          </StatusActionButton>

          <StatusActionButton
            kind="featured"
            isOn={doctor.isFeatured}
            appearance="chip"
            disabled={loading}
            onClick={onToggleFeatured}
            className="!px-2 !py-1.5 !text-[11px]"
          >
            <Star size={12} />
            {doctor.isFeatured ? 'Unfeature' : 'Feature'}
          </StatusActionButton>

          <StatusActionButton
            kind="sponsored"
            isOn={doctor.isSponsored}
            appearance="chip"
            disabled={loading}
            onClick={onToggleSponsored}
            className="!px-2 !py-1.5 !text-[11px]"
          >
            <BadgeCheck size={12} />
            {doctor.isSponsored ? 'Unsponsor' : 'Sponsor'}
          </StatusActionButton>

          <button
            type="button"
            disabled={loading}
            onClick={onDelete}
            className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md border border-red-200 bg-red-50 px-2 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            <Trash2 size={12} />
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
