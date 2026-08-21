export type Medicine = {
  id: string;

  // ============================================================
  // BASIC INFORMATION
  // ============================================================

  name: string;

  genericName: string;

  category: string;

  categoryId?: string | null;

  categoryName?: string | null;

  manufacturer?: string | null;

  description: string;

  // ============================================================
  // MEDICAL INFORMATION
  // ============================================================

  uses: string[];

  dosage?: string | null;

  precautions: string[];

  sideEffects: string[];

  interactions: string[];

  storage?: string | null;

  howItWorks?: string | null;

  // ============================================================
  // MEDIA
  // ============================================================

  imageUrl?: string | null;

  // ============================================================
  // ADMIN / CONTENT
  // ============================================================

  isFeatured: boolean;

  isActive: boolean;

  viewCount: number;

  // ============================================================
  // AFFILIATE
  // ============================================================

  affiliateUrl?: string | null;

  affiliateLabel?: string | null;

  // ============================================================
  // OPTIONAL LEGACY / EXISTING DATA
  // ============================================================

  price?: number | null;

  mrp?: number | null;

  discountPercentage?: number | null;

  // ============================================================
  // TIMESTAMPS
  // ============================================================

  createdAt?: string | null;

  updatedAt?: string | null;
};

/* ============================================================
 * MEDICINE LIST RESPONSE
 * ============================================================ */

export type MedicineListResponse = {
  items: Medicine[];

  total: number;

  page: number;

  pageSize: number;

  totalPages: number;
};