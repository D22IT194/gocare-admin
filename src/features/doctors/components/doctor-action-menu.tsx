'use client';

import {
  CheckCircle2,
  Edit,
  Eye,
  MoreHorizontal,
  Power,
  Star,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

import {
  useState,
} from 'react';

import type {
  Doctor,
} from '../types/doctor';

import { StatusActionButton } from '@/components/common/status-action-button';

type Props = {
  doctor: Doctor;

  loading?: boolean;

  onView: () => void;

  onEdit: () => void;

  onToggleStatus: () => void;

  onToggleVerification: () => void;

  onToggleFeatured: () => void;

  onToggleSponsored: () => void;
};

export function DoctorActionMenu({
  doctor,
  loading = false,

  onView,
  onEdit,

  onToggleStatus,
  onToggleVerification,
  onToggleFeatured,
  onToggleSponsored,
}: Props) {
  const [
    open,
    setOpen,
  ] = useState(false);

  const close = () => {
    setOpen(false);
  };

  const handle =
    (callback: () => void) => {
      close();
      callback();
    };

  return (
    <div className="relative">

      {/* ================================================== */}
      {/* ACTION BUTTON */}
      {/* ================================================== */}

      <button
        type="button"
        disabled={loading}
        onClick={() =>
          setOpen(
            (value) => !value,
          )
        }
        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="Doctor actions"
        aria-expanded={open}
      >
        <MoreHorizontal
          size={19}
        />
      </button>

      {open && (
        <>
          {/* ================================================== */}
          {/* BACKDROP */}
          {/* ================================================== */}

          <button
            type="button"
            aria-label="Close menu"
            onClick={close}
            className="fixed inset-0 z-40 cursor-default"
          />

          {/* ================================================== */}
          {/* MENU */}
          {/* ================================================== */}

          <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">

            {/* ================================================== */}
            {/* VIEW */}
            {/* ================================================== */}

            <button
              type="button"
              onClick={() =>
                handle(onView)
              }
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
            >
              <Eye
                size={16}
                className="text-slate-500"
              />

              View Doctor
            </button>

            {/* ================================================== */}
            {/* EDIT */}
            {/* ================================================== */}

            <button
              type="button"
              onClick={() =>
                handle(onEdit)
              }
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
            >
              <Edit
                size={16}
                className="text-slate-500"
              />

              Edit Doctor
            </button>

            <div className="my-1 border-t border-slate-100" />

            <StatusActionButton
              kind="active"
              isOn={doctor.isActive}
              appearance="menu"
              onClick={() => handle(onToggleStatus)}
            >
              <Power size={16} />
              {doctor.isActive ? 'Deactivate' : 'Activate'}
            </StatusActionButton>

            <StatusActionButton
              kind="verified"
              isOn={doctor.isVerified}
              appearance="menu"
              onClick={() => handle(onToggleVerification)}
            >
              {doctor.isVerified ? (
                <XCircle size={16} />
              ) : (
                <ShieldCheck size={16} />
              )}
              {doctor.isVerified ? 'Remove Verification' : 'Verify Doctor'}
            </StatusActionButton>

            <StatusActionButton
              kind="featured"
              isOn={doctor.isFeatured}
              appearance="menu"
              onClick={() => handle(onToggleFeatured)}
            >
              <Star size={16} />
              {doctor.isFeatured ? 'Remove Featured' : 'Make Featured'}
            </StatusActionButton>

            <StatusActionButton
              kind="sponsored"
              isOn={doctor.isSponsored}
              appearance="menu"
              onClick={() => handle(onToggleSponsored)}
            >
              <CheckCircle2 size={16} />
              {doctor.isSponsored ? 'Remove Sponsored' : 'Make Sponsored'}
            </StatusActionButton>

          </div>
        </>
      )}

    </div>
  );
}