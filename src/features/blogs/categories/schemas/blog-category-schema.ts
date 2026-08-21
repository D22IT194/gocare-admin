import { z } from "zod";

// ============================================================
// BLOG CATEGORY SCHEMA
// ============================================================

export const blogCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(
      1,
      "Category name is required.",
    )
    .max(
      100,
      "Category name must be 100 characters or less.",
    ),

  slug: z
    .string()
    .trim()
    .min(
      1,
      "Slug is required.",
    )
    .max(
      100,
      "Slug must be 100 characters or less.",
    )
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug can only contain lowercase letters, numbers, and hyphens.",
    ),

  description: z
    .string()
    .trim()
    .max(
      500,
      "Description must be 500 characters or less.",
    )
    .optional()
    .or(z.literal("")),

  imageUrl: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),

  isActive: z
    .boolean()
    .default(true),
});

// ============================================================
// FORM TYPE
// ============================================================

export type BlogCategoryFormValues =
  z.infer<
    typeof blogCategorySchema
  >;