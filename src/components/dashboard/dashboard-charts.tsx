"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { DashboardStats } from "@/features/dashboard/services/dashboard-service";

const PIE_COLORS = ["#059669", "#dc2626", "#64748b"];
const BAR_COLOR = "#2563eb";
const LINE_COLOR = "#7c3aed";

type Props = {
  stats: DashboardStats | null;
  loading: boolean;
};

export function DashboardCharts({ stats, loading }: Props) {
  if (loading) {
    return (
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    );
  }

  const userStatus = stats?.userStatus ?? [];
  const distribution = stats?.distribution ?? [];
  const registrations = stats?.registrations ?? [];

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <ChartCard title="User access" subtitle="Same source as the Users page">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={userStatus}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={84}
              paddingAngle={3}
            >
              {userStatus.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={PIE_COLORS[index % PIE_COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs text-slate-500">
          {userStatus.map((entry, index) => (
            <span key={entry.name} className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: PIE_COLORS[index % PIE_COLORS.length] }}
              />
              {entry.name} ({entry.value})
            </span>
          ))}
        </div>
      </ChartCard>

      <ChartCard title="Catalog mix" subtitle="Records across modules">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={distribution} margin={{ left: -16, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} height={48} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="value" fill={BAR_COLOR} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="New users" subtitle="Last 6 months">
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={registrations} margin={{ left: -16, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="value"
              stroke={LINE_COLOR}
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}
