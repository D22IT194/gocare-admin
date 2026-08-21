import { z } from "zod";

export const firstAidCategorySchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(
        2,
        "Category name must be at least 2 characters.",
      ),

    slug: z
      .string()
      .trim()
      .min(
        2,
        "Slug is required.",
      )
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Use lowercase letters, numbers and hyphens only.",
      ),

    description: z
      .string()
      .optional()
      .or(z.literal("")),

    icon: z
      .string()
      .optional()
      .or(z.literal("")),

    imageUrl: z
      .string()
      .optional()
      .or(z.literal("")),

    isActive: z.boolean(),
  });

export type FirstAidCategoryFormValues =
  z.infer<
    typeof firstAidCategorySchema
  >;