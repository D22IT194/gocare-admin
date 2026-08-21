import {
  Bookmark,
  Building2,
  HeartPulse,
  Newspaper,
  Pill,
  ShieldAlert,
  ShoppingBag,
  Stethoscope,
  UserCheck,
  Users,
} from "lucide-react";

import type { DashboardStats } from "@/features/dashboard/services/dashboard-service";
import { DashboardStatCard } from "./dashboard-stat-card";

type Props = {
  stats: DashboardStats | null;
  loading: boolean;
};

export function DashboardStatsGrid({ stats, loading }: Props) {
  const users = stats?.users;
  const catalog = stats?.catalog;
  const value = (input: number | undefined) => (loading ? "—" : input ?? 0);

  const cards = [
    {
      title: "Total users",
      value: value(users?.total),
      hint: `${users?.active ?? 0} active · ${users?.disabled ?? 0} disabled`,
      icon: Users,
      tone: "blue" as const,
    },
    {
      title: "Active accounts",
      value: value(users?.active),
      hint: "Enabled Firebase sign-in",
      icon: UserCheck,
      tone: "green" as const,
    },
    {
      title: "Doctors",
      value: value(catalog?.doctors.total),
      hint: `${catalog?.doctors.verified ?? 0} verified · ${catalog?.doctors.featured ?? 0} featured`,
      icon: Stethoscope,
      tone: "violet" as const,
    },
    {
      title: "Facilities",
      value: value(catalog?.facilities.total),
      hint: `${catalog?.facilities.active ?? 0} active`,
      icon: Building2,
      tone: "amber" as const,
    },
    {
      title: "Medicines",
      value: value(catalog?.medicines.total),
      hint: `${catalog?.medicines.active ?? 0} active`,
      icon: Pill,
      tone: "rose" as const,
    },
    {
      title: "Medical equipment",
      value: value(catalog?.equipment.total),
      hint: `${catalog?.equipment.sponsored ?? 0} sponsored`,
      icon: HeartPulse,
      tone: "blue" as const,
    },
    {
      title: "Blogs",
      value: value(catalog?.blogs.total),
      hint: `${catalog?.blogs.featured ?? 0} featured`,
      icon: Newspaper,
      tone: "violet" as const,
    },
    {
      title: "First aid guides",
      value: value(catalog?.firstAid.total),
      hint: `${catalog?.firstAid.active ?? 0} active`,
      icon: Bookmark,
      tone: "green" as const,
    },
    {
      title: "Emergency contacts",
      value: value(catalog?.emergency.total),
      hint: `${catalog?.emergency.featured ?? 0} featured`,
      icon: ShieldAlert,
      tone: "rose" as const,
    },
    {
      title: "Affiliate products",
      value: value(catalog?.affiliates.total),
      hint: `${catalog?.affiliates.active ?? 0} active`,
      icon: ShoppingBag,
      tone: "amber" as const,
    },
    {
      title: "Users with health info",
      value: value(users?.withHealth),
      hint: `${users?.withEmail ?? 0} have email on file`,
      icon: HeartPulse,
      tone: "slate" as const,
    },
    {
      title: "Users with phone",
      value: value(users?.withPhone),
      hint: "From Users directory merge",
      icon: Users,
      tone: "slate" as const,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div key={card.title} className={loading ? "animate-pulse" : undefined}>
          <DashboardStatCard
            title={card.title}
            value={card.value}
            icon={card.icon}
            hint={card.hint}
            tone={card.tone}
          />
        </div>
      ))}
    </div>
  );
}
