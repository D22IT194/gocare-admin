"use client";

import Link from "next/link";
import { Eye, Bookmark, Star, Building2, Sparkles } from "lucide-react";

import type {
  DashboardRankedItem,
  DashboardStats,
} from "@/features/dashboard/services/dashboard-service";

type Props = {
  stats: DashboardStats | null;
  loading: boolean;
};

export function DashboardRankings({ stats, loading }: Props) {
  if (loading) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <RankingCard
        title="Most viewed"
        subtitle="Medicines, equipment, first aid, blogs"
        icon={<Eye size={16} />}
        items={stats?.mostViewed ?? []}
        metricLabel="views"
        empty="No view counts recorded yet."
      />
      <RankingCard
        title="Most saved"
        subtitle="Save, bookmark, or favorite counts"
        icon={<Bookmark size={16} />}
        items={stats?.mostSaved ?? []}
        metricLabel="saves"
        empty="No save counts are stored on records yet."
      />
      <RankingCard
        title="Top doctors"
        subtitle="Highest review activity"
        icon={<Star size={16} />}
        items={stats?.topDoctors ?? []}
        metricLabel="reviews"
        empty="No doctor reviews yet."
      />
      <RankingCard
        title="Top facilities"
        subtitle="Highest review activity"
        icon={<Building2 size={16} />}
        items={stats?.topFacilities ?? []}
        metricLabel="reviews"
        empty="No facility reviews yet."
      />
      <div className="lg:col-span-2">
        <RankingCard
          title="Featured content"
          subtitle="Currently marked featured across modules"
          icon={<Sparkles size={16} />}
          items={stats?.topFeatured ?? []}
          metricLabel=""
          empty="Nothing is marked featured yet."
        />
      </div>
    </div>
  );
}

function RankingCard({
  title,
  subtitle,
  icon,
  items,
  metricLabel,
  empty,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  items: DashboardRankedItem[];
  metricLabel: string;
  empty: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          {icon}
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
          {empty}
        </p>
      ) : (
        <ol className="space-y-2">
          {items.map((item, index) => (
            <li key={`${item.type}-${item.id}`}>
              <Link
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {item.title}
                  </p>
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">
                    {item.type}
                  </p>
                </div>
                {metricLabel ? (
                  <span className="shrink-0 text-sm font-semibold text-slate-700">
                    {item.metric.toLocaleString()}{" "}
                    <span className="text-xs font-medium text-slate-400">
                      {metricLabel}
                    </span>
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
