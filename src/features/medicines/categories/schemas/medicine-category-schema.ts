import { z } from "zod";

export const medicineCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required.")
    .max(100, "Category name must be 100 characters or less."),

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
    .url("Please enter a valid image URL.")
    .optional()
    .or(z.literal("")),

  iconName: z
    .string()
    .trim()
    .max(
      100,
      "Icon name must be 100 characters or less.",
    )
    .optional()
    .or(z.literal("")),

  isActive: z.boolean(),

  sortOrder: z
    .number()
    .int("Sort order must be a whole number.")
    .min(0, "Sort order cannot be negative."),
});

export type MedicineCategoryFormValues =
  z.infer<typeof medicineCategorySchema>;