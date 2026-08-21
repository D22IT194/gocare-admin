export type MedicineCategory = {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  iconName?: string | null;
  isActive: boolean;
  medicineCount: number;
  createdAt?: string;
  updatedAt?: string;
  sortOrder: number;
};

// export type MedicineCategory = {
//   id: string;
//   name: string;
//   description?: string | null;
//   imageUrl?: string | null;
//   iconName?: string | null;
//   isActive: boolean;
//   sortOrder: number;
// };
