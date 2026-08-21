import { z } from "zod";

export const blogVideoSchema = z.object({
  id: z.string(),
  url: z.string().trim().optional().or(z.literal("")),
  title: z.string().trim().optional().or(z.literal("")),
});

export const blogDoctorRecommendationSchema = z.object({
  doctorId: z.string().trim().optional().or(z.literal("")),
  doctorName: z.string().trim().optional().or(z.literal("")),
  specialityName: z.string().trim().optional().or(z.literal("")),
  profileImageUrl: z.string().trim().optional().or(z.literal("")),
  reason: z.string().trim().optional().or(z.literal("")),
  priority: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const blogHospitalRecommendationSchema = z.object({
  hospitalId: z.string().trim().optional().or(z.literal("")),
  hospitalName: z.string().trim().optional().or(z.literal("")),
  city: z.string().trim().optional().or(z.literal("")),
  typeName: z.string().trim().optional().or(z.literal("")),
  reason: z.string().trim().optional().or(z.literal("")),
  priority: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const blogAffiliateProductSchema = z.object({
  id: z.string(),
  name: z.string().trim().optional().or(z.literal("")),
  description: z.string().trim().optional().or(z.literal("")),
  imageUrl: z.string().trim().optional().or(z.literal("")),
  productUrl: z.string().trim().optional().or(z.literal("")),
  affiliateUrl: z.string().trim().optional().or(z.literal("")),
  affiliateLabel: z.string().trim().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const blogFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required.")
      .max(200, "Title must be 200 characters or less."),
    description: z
      .string()
      .trim()
      .min(1, "Description is required.")
      .max(2000, "Description must be 2000 characters or less."),
    category: z.string().trim().min(1, "Category is required."),
    readTime: z.string().trim().min(1, "Read time is required."),
    imageUrl: z.string().trim().optional().or(z.literal("")),
    imageUrls: z.array(z.string().trim().optional().or(z.literal(""))).default([]),
    videoUrl: z.string().trim().optional().or(z.literal("")),
    videos: z.array(blogVideoSchema).default([]),
    authorName: z.string().trim().min(1, "Author name is required."),
    authorRole: z.string().trim().min(1, "Author role is required."),
    publishedAt: z.string().min(1, "Published date is required."),
    content: z.string().trim().min(1, "Article content is required."),
    tags: z.array(z.string().trim().min(1)).default([]),
    doctorRecommendations: z.array(blogDoctorRecommendationSchema).default([]),
    hospitalRecommendations: z
      .array(blogHospitalRecommendationSchema)
      .default([]),
    affiliateProducts: z.array(blogAffiliateProductSchema).default([]),
    isFeatured: z.coerce.boolean(),
    isSponsored: z.coerce.boolean(),
  })
  .superRefine((values, ctx) => {
    const images = (values.imageUrls ?? [])
      .map((url) => String(url ?? "").trim())
      .filter(Boolean);
    const cover = String(values.imageUrl ?? "").trim() || images[0] || "";
    if (!cover) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["imageUrls"],
        message: "Add at least one blog image.",
      });
    }
  });

export type BlogFormValues = z.infer<typeof blogFormSchema>;
