export type BlogVideo = {
  id: string;
  url: string;
  title?: string | null;
};

export type BlogDoctorRecommendation = {
  doctorId: string;
  doctorName?: string | null;
  specialityName?: string | null;
  profileImageUrl?: string | null;
  reason?: string | null;
  priority: number;
  isActive: boolean;
};

export type BlogHospitalRecommendation = {
  hospitalId: string;
  hospitalName?: string | null;
  city?: string | null;
  typeName?: string | null;
  reason?: string | null;
  priority: number;
  isActive: boolean;
};

export type BlogAffiliateProduct = {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  productUrl?: string | null;
  affiliateUrl?: string | null;
  affiliateLabel?: string | null;
  isActive: boolean;
};

export type Blog = {
  id: string;

  title: string;
  description: string;
  category: string;
  readTime: string;

  imageUrl: string;
  imageUrls?: string[];

  videoUrl: string | null;
  videos?: BlogVideo[];

  authorName: string;
  authorRole: string;

  publishedAt: string;

  content: string;

  tags: string[];

  doctorRecommendations?: BlogDoctorRecommendation[];
  hospitalRecommendations?: BlogHospitalRecommendation[];
  affiliateProducts?: BlogAffiliateProduct[];

  isFeatured: boolean;
  isSponsored: boolean;

  createdAt?: string;
  updatedAt?: string;
};

export type BlogListResponse = {
  success: boolean;
  data: Blog[];
  total: number;
  message?: string;
};
