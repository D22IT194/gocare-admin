"use client";

import { AlertCircle } from "lucide-react";

import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardRankings } from "@/components/dashboard/dashboard-rankings";
import { DashboardStatsGrid } from "@/components/dashboard/dashboard-stats-grid";
import { useDashboardStats } from "@/features/dashboard/hooks/use-dashboard-stats";

export default function DashboardPage() {
  const { stats, loading, error, refresh } = useDashboardStats();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <DashboardHeader
          onRefresh={refresh}
          loading={loading}
          generatedAt={stats?.generatedAt}
        />

        {error ? (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        ) : null}

        <DashboardStatsGrid stats={stats} loading={loading} />

        <div className="mt-6">
          <DashboardCharts stats={stats} loading={loading} />
        </div>

        <div className="mt-6">
          <DashboardRankings stats={stats} loading={loading} />
        </div>
      </div>
    </div>
  );
}
