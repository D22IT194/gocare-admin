import {
  Activity,
  Building2,
  Pill,
  Stethoscope,
} from 'lucide-react';

const activities = [
  {
    title: 'Medicine management',
    description:
      'Manage medicine information and categories.',
    href: '/medicines',
    icon: Pill,
  },
  {
    title: 'Medical equipment',
    description:
      'Manage equipment and affiliate products.',
    href: '/medical-equipment',
    icon: Activity,
  },
  {
    title: 'Healthcare facilities',
    description:
      'Manage hospitals, clinics and facilities.',
    href: '/healthcare/facilities',
    icon: Building2,
  },
  {
    title: 'Doctors',
    description:
      'Manage doctor profiles.',
    href: '/healthcare/doctors',
    icon: Stethoscope,
  },
];

export function RecentActivity() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-semibold text-slate-900">
          Management Overview
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Quick access to major GoCare modules.
        </p>
      </div>

      <div className="space-y-3">
        {activities.map((item) => {
          const Icon = item.icon;

          return (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-slate-50"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Icon size={18} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800">
                  {item.title}
                </p>

                <p className="mt-0.5 truncate text-xs text-slate-400">
                  {item.description}
                </p>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}