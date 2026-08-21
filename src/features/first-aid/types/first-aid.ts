// ============================================================
// FIRST AID TYPES
// ============================================================

export type FirstAidVideo = {
  id: string;
  title: string;
  description?: string | null;

  url: string;
  thumbnailUrl?: string | null;

  platform?: "youtube" | "vimeo" | "other";

  durationSeconds?: number | null;

  isActive: boolean;
};

// ============================================================
// STEP IMAGE
// ============================================================

export type FirstAidStepImage = {
  id: string;

  // Which step this image belongs to.
  // Example: step index 0, 1, 2...
  stepIndex: number;

  imageUrl: string;

  caption?: string | null;
};

// ============================================================
// DOCTOR RECOMMENDATION
// ============================================================

export type DoctorRecommendation = {
  doctorId: string;
  doctorName?: string | null;
  specialityName?: string | null;
  profileImageUrl?: string | null;
  reason?: string | null;
  priority: number;
  isActive: boolean;
};

export type HospitalRecommendation = {
  hospitalId: string;
  hospitalName?: string | null;
  city?: string | null;
  typeName?: string | null;
  reason?: string | null;
  priority: number;
  isActive: boolean;
};

// ============================================================
// AFFILIATE PRODUCT
// ============================================================

export type FirstAidProduct = {
  id: string;

  name: string;

  description?: string | null;

  imageUrl?: string | null;

  productUrl?: string | null;

  affiliateUrl?: string | null;

  affiliateLabel?: string | null;

  price?: number | null;

  priority: number;

  isActive: boolean;
};

// ============================================================
// FIRST AID
// ============================================================

export type FirstAid = {
  id: string;

  // ============================================================
  // BASIC INFORMATION
  // ============================================================

  title: string;

  slug: string;

  description: string;

  icon: string;

  imageUrl?: string | null;

  // ============================================================
  // CATEGORY
  // ============================================================

  category: string;

  categoryId?: string | null;

  // ============================================================
  // FIRST AID CONTENT
  // ============================================================

  requiredItems: string[];

  /*
   * Kept as string[] because the current Flutter
   * FirstAidModel expects List<String>.
   */
  steps: string[];

  doNot: string[];

  whenToCallEmergency: string;

  // ============================================================
  // MEDIA
  // ============================================================

  videos: FirstAidVideo[];

  stepImages: FirstAidStepImage[];

  // ============================================================
  // MEDICAL RECOMMENDATIONS
  // ============================================================

  doctorRecommendations: DoctorRecommendation[];

  hospitalRecommendations: HospitalRecommendation[];

  // ============================================================
  // PRODUCTS / AFFILIATE
  // ============================================================

  products: FirstAidProduct[];

  // ============================================================
  // ADMIN
  // ============================================================

  isActive: boolean;

  isFeatured: boolean;

  viewCount: number;

  // ============================================================
  // TIMESTAMPS
  // ============================================================

  createdAt?: string | null;

  updatedAt?: string | null;
};

// ============================================================
// LIST RESPONSE
// ============================================================

export type FirstAidListResponse = {
  items: FirstAid[];

  total: number;

  page: number;

  pageSize: number;

  totalPages: number;
};

// ============================================================
// API PARAMS
// ============================================================

export type GetFirstAidParams = {
  search?: string;

  categoryId?: string;

  active?: boolean;

  featured?: boolean;

  page?: number;
};