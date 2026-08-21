export type FirstAidCategory = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  imageUrl?: string | null;

  isActive: boolean;

  createdAt?: string | null;
  updatedAt?: string | null;
};

export type FirstAidCategoryListResponse = {
  items: FirstAidCategory[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};