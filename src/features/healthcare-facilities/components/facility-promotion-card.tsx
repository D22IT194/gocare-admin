import {
  BadgeCheck,
  Megaphone,
  Star,
} from 'lucide-react';

import type {
  HealthcareFacility,
} from '../types/healthcare-facility';

// ============================================================
// COMPONENT
// ============================================================

export function FacilityPromotionCard({
  facility,
}: {
  facility: HealthcareFacility;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="border-b border-slate-100 px-5 py-4">

        <div className="flex items-center gap-3">

          <Megaphone
            size={19}
            className="text-blue-600"
          />

          <div>

            <h2 className="font-semibold text-slate-900">
              Promotion & Branding
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Commercial visibility settings.
            </p>

          </div>

        </div>

      </div>

      <div className="grid gap-3 p-5 sm:grid-cols-3">

        <Status
          icon={
            <BadgeCheck
              size={18}
            />
          }
          label="Verified"
          active={
            facility.isVerified
          }
        />

        <Status
          icon={
            <Star
              size={18}
            />
          }
          label="Featured"
          active={
            facility.isFeatured
          }
        />

        <Status
          icon={
            <Megaphone
              size={18}
            />
          }
          label="Sponsored"
          active={
            facility.isSponsored
          }
        />

      </div>

    </section>
  );
}

// ============================================================
// STATUS
// ============================================================

function Status({
  icon,
  label,
  active,
}: {
  icon: React.ReactNode;

  label: string;

  active: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        active
          ? 'border-blue-200 bg-blue-50 text-blue-700'
          : 'border-slate-200 bg-slate-50 text-slate-400'
      }`}
    >

      {icon}

      <p className="mt-2 text-sm font-semibold">
        {label}
      </p>

      <p className="mt-0.5 text-xs">
        {active
          ? 'Enabled'
          : 'Disabled'}
      </p>

    </div>
  );
}