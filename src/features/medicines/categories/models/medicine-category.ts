export type MedicineCategory = {
  id: string;

  name: string;

  description: string | null;

  imageUrl: string | null;

  iconName: string | null;

  isActive: boolean;

  sortOrder: number;

  createdAt: string | null;

  updatedAt: string | null;
};