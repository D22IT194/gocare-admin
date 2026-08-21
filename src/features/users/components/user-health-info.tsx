import { Activity, Droplets, Ruler, Scale, ShieldAlert } from "lucide-react";

import type { AdminUser } from "../types/user";

type Props = {
  user: AdminUser;
};

export function UserHealthInfo({ user }: Props) {
  const health = user.healthInformation;
  const bmi = getBmi(health?.height, health?.weight);

  const vitals = [
    {
      label: "Blood group",
      value: health?.bloodGroup || "—",
      icon: <Droplets size={16} />,
      accent: "bg-red-50 text-red-600",
    },
    {
      label: "Height",
      value: health?.height != null ? `${health.height} cm` : "—",
      icon: <Ruler size={16} />,
      accent: "bg-blue-50 text-blue-600",
    },
    {
      label: "Weight",
      value: health?.weight != null ? `${health.weight} kg` : "—",
      icon: <Scale size={16} />,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "BMI",
      value: bmi ? bmi.toFixed(1) : "—",
      icon: <Activity size={16} />,
      accent: "bg-violet-50 text-violet-600",
    },
  ];

  const notes = [
    { label: "Date of birth", value: formatDate(health?.dateOfBirth) },
    { label: "Gender", value: health?.gender || "Not provided" },
    { label: "Allergies", value: health?.allergies || "None provided" },
    {
      label: "Medical conditions",
      value: health?.medicalConditions || "None provided",
    },
    {
      label: "Current medications",
      value: health?.currentMedications || "None provided",
    },
    {
      label: "Emergency notes",
      value: health?.emergencyNotes || "None provided",
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2">
          <ShieldAlert size={16} className="text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Health information
          </h2>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          Clinical profile submitted by the user.
        </p>
      </div>

      <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
        {vitals.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-100 bg-white p-4"
          >
            <div
              className={`mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg ${item.accent}`}
            >
              {item.icon}
            </div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              {item.label}
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 border-t border-slate-100 p-5 sm:grid-cols-2">
        {notes.map((field) => (
          <div key={field.label} className="rounded-xl bg-slate-50 p-4">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              {field.label}
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm font-medium text-slate-800">
              {field.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function getBmi(height?: number | null, weight?: number | null) {
  if (!height || !weight || height <= 0) {
    return null;
  }
  const meters = height / 100;
  return weight / (meters * meters);
}

function formatDate(value?: string | null) {
  if (!value) {
    return "Not provided";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
