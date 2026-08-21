export type FacilityType = {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type FacilityTypeInput = {
  name: string;
  description?: string;
  isActive?: boolean;
  sortOrder?: number;
};
