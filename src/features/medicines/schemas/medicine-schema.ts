import { z } from "zod";

export const medicineSchema = z.object({
  name: z
    .string()
    .trim()
    .min(
      2,
      "Medicine name is required",
    ),

  genericName: z
    .string()
    .trim()
    .min(
      2,
      "Generic name is required",
    ),

  categoryId: z
    .string()
    .min(
      1,
      "Please select a category",
    ),

  description: z
    .string()
    .trim()
    .min(
      10,
      "Description must be at least 10 characters",
    ),

  uses: z
    .array(z.string().trim())
    .default([]),

  precautions: z
    .array(z.string().trim())
    .default([]),

  sideEffects: z
    .array(z.string().trim())
    .default([]),

  interactions: z
    .array(z.string().trim())
    .default([]),

  storage: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),

  howItWorks: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),

  imageUrl: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),

  isFeatured: z
    .boolean()
    .default(false),

  isActive: z
    .boolean()
    .default(true),

    affiliateUrl: z
      .string()
      .trim()
      .url("Enter a valid affiliate URL")
      .optional()
      .or(z.literal("")),

    affiliateLabel: z
      .string()
      .trim()
      .max(80, "Button label must be 80 characters or less.")
      .optional()
      .or(z.literal("")),

    publishedAt: z
      .string()
      .trim()
      .optional()
      .or(z.literal("")),
});

export type MedicineFormValues =
  z.infer<typeof medicineSchema>;