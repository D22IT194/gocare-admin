'use client';

import {
  CheckCircle2,
  Eye,
  MoreHorizontal,
  Pencil,
  Power,
  ShieldCheck,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';

import {
  useEffect,
  useRef,
  useState,
} from 'react';

import { createPortal } from 'react-dom';

import { StatusActionButton } from '@/components/common/status-action-button';

import type { HealthcareFacility } from '../types/healthcare-facility';

type Props = {
  facility: HealthcareFacility;
  loading?: boolean;
  onView: () => void;
  onEdit: () => void;
  onToggleStatus: () => void;
  onToggleVerification: () => void;
  onToggleFeatured: () => void;
  onToggleSponsored: () => void;
  onDelete: () => void;
};

export function FacilityActionMenu({
  facility,
  loading = false,
  onView,
  onEdit,
  onToggleStatus,
  onToggleVerification,
  onToggleFeatured,
  onToggleSponsored,
  onDelete,
}: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, right: 0 });

  function close() {
    setOpen(false);
  }

  function handle(callback: () => void) {
    close();
    callback();
  }

  useEffect(() => {
    if (!open || !buttonRef.current) {
      return;
    }

    function updatePosition() {
      const rect = buttonRef.current?.getBoundingClientRect();

      if (!rect) {
        return;
      }

      const menuHeight = 420;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < menuHeight && rect.top > menuHeight;

      setCoords({
        top: openUp ? rect.top - menuHeight - 8 : rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    }

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  const itemClass =
    'flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50';

  return (
    <div>
      <button
        ref={buttonRef}
        type="button"
        disabled={loading}
        onClick={() => setOpen((value) => !value)}
        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="Facility actions"
      >
        <MoreHorizontal size={19} />
      </button>

      {open &&
        createPortal(
          <>
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="fixed inset-0 z-[80] cursor-default"
            />

            <div
              className="fixed z-[90] w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-2xl"
              style={{
                top: coords.top,
                right: coords.right,
              }}
            >
              <button type="button" onClick={() => handle(onView)} className={itemClass}>
                <Eye size={16} />
                View
              </button>

              <button type="button" onClick={() => handle(onEdit)} className={itemClass}>
                <Pencil size={16} />
                Edit
              </button>

              <div className="my-1 border-t border-slate-100" />

              <StatusActionButton
                kind="active"
                isOn={facility.isActive}
                appearance="menu"
                onClick={() => handle(onToggleStatus)}
              >
                <Power size={16} />
                {facility.isActive ? 'Deactivate' : 'Activate'}
              </StatusActionButton>

              <StatusActionButton
                kind="verified"
                isOn={facility.isVerified}
                appearance="menu"
                onClick={() => handle(onToggleVerification)}
              >
                {facility.isVerified ? (
                  <XCircle size={16} />
                ) : (
                  <ShieldCheck size={16} />
                )}
                {facility.isVerified ? 'Unverify' : 'Verify'}
              </StatusActionButton>

              <StatusActionButton
                kind="featured"
                isOn={facility.isFeatured}
                appearance="menu"
                onClick={() => handle(onToggleFeatured)}
              >
                <Star size={16} />
                {facility.isFeatured ? 'Unfeature' : 'Feature'}
              </StatusActionButton>

              <StatusActionButton
                kind="sponsored"
                isOn={facility.isSponsored}
                appearance="menu"
                onClick={() => handle(onToggleSponsored)}
              >
                <CheckCircle2 size={16} />
                {facility.isSponsored ? 'Unsponsor' : 'Sponsor'}
              </StatusActionButton>

              <div className="my-1 border-t border-slate-100" />

              <button
                type="button"
                onClick={() => handle(onDelete)}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </>,
          document.body,
        )}
    </div>
  );
}
