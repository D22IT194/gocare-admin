'use client';

import Link from 'next/link';

import {
  Building2,
  HeartPulse,
  Pill,
  Plus,
  Stethoscope,
} from 'lucide-react';

const actions = [
  {
    title: 'Add Medicine',
    href: '/medicines/new',
    icon: Pill,
  },
  {
    title: 'Add Equipment',
    href: '/medical-equipment/new',
    icon: HeartPulse,
  },
  {
    title: 'Add Doctor',
    href: '/healthcare/doctors/new',
    icon: Stethoscope,
  },
  {
    title: 'Add Facility',
    href: '/healthcare/facilities/new',
    icon: Building2,
  },
];

export function QuickActions() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="font-semibold text-slate-900">
          Quick Actions
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Quickly add new application data.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-blue-200 hover:bg-blue-50"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-600">
                <Icon size={17} />
              </div>

              <span className="text-sm font-medium text-slate-700 group-hover:text-blue-700">
                {action.title}
              </span>

              <Plus
                size={15}
                className="ml-auto text-slate-300 group-hover:text-blue-500"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}