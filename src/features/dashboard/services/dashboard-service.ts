import { adminFetch } from "@/lib/api/admin-fetch";

export type DashboardNamedCount = {
  name: string;
  value: number;
};

export type DashboardRankedItem = {
  id: string;
  title: string;
  metric: number;
  href: string;
  type: string;
};

export type DashboardCatalogGroup = {
  total: number;
  active?: number;
  featured?: number;
  sponsored?: number;
  verified?: number;
};

export type DashboardStats = {
  generatedAt: string;
  users: {
    total: number;
    active: number;
    disabled: number;
    unknown: number;
    withEmail: number;
    withPhone: number;
    withHealth: number;
  };
  catalog: {
    medicines: DashboardCatalogGroup;
    equipment: DashboardCatalogGroup;
    doctors: DashboardCatalogGroup;
    facilities: DashboardCatalogGroup;
    blogs: DashboardCatalogGroup;
    firstAid: DashboardCatalogGroup;
    emergency: DashboardCatalogGroup;
    affiliates: DashboardCatalogGroup;
  };
  distribution: DashboardNamedCount[];
  userStatus: DashboardNamedCount[];
  registrations: DashboardNamedCount[];
  mostViewed: DashboardRankedItem[];
  mostSaved: DashboardRankedItem[];
  topDoctors: DashboardRankedItem[];
  topFacilities: DashboardRankedItem[];
  topFeatured: DashboardRankedItem[];
};

type DashboardResponse = {
  success: boolean;
  data: DashboardStats;
  message?: string;
};

export async function getDashboardStats() {
  const response = await adminFetch<DashboardResponse>(
    "/api/admin/dashboard/stats",
  );

  if (!response?.success || !response.data) {
    throw new Error(response?.message ?? "Unable to load dashboard statistics.");
  }

  return response.data;
}
