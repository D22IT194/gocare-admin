import {
  Building2,
  Globe,
  Mail,
  Phone,
} from 'lucide-react';

import type {
  HealthcareFacility,
} from '../types/healthcare-facility';

// ============================================================
// PROPS
// ============================================================

type Props = {
  facility: HealthcareFacility;
};

// ============================================================
// COMPONENT
// ============================================================

export function FacilityOverview({
  facility,
}: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="border-b border-slate-100 px-5 py-4">

        <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={19} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Overview
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Contact details, description, and facility information.
              </p>
            </div>

        </div>

      </div>

      <div className="p-5">

        {facility.description && (
          <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
            {
              facility.description
            }
          </p>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2">

          <Info
            icon={
              <Phone
                size={16}
              />
            }
            label="Phone"
            value={
              facility.phone ||
              'Not available'
            }
          />

          <Info
            icon={
              <Mail
                size={16}
              />
            }
            label="Email"
            value={
              facility.email ||
              'Not available'
            }
          />

          <Info
            icon={
              <Globe
                size={16}
              />
            }
            label="Website"
            value={
              facility.website ||
              'Not available'
            }
          />

          <Info
            icon={
              <Building2
                size={16}
              />
            }
            label="Address"
            value={`${facility.address}, ${facility.city}`}
          />

        </div>

      </div>

    </section>
  );
}

// ============================================================
// INFO
// ============================================================

function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;

  label: string;

  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">

      <div className="flex items-center gap-2 text-slate-400">

        {icon}

        <span className="text-xs font-medium">
          {label}
        </span>

      </div>

      <p className="mt-1.5 break-words text-sm font-medium text-slate-700">
        {value}
      </p>

    </div>
  );
}