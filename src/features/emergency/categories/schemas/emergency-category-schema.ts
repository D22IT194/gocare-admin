import { z } from "zod";

// ============================================================
// EMERGENCY CATEGORY SCHEMA
// ============================================================

export const emergencyCategorySchema =
  z.object({
    // ==========================================================
    // BASIC
    // ==========================================================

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
        "Category slug is required.",
      )
      .max(
        150,
        "Category slug must be 150 characters or less.",
      )
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug can only contain lowercase letters, numbers and hyphens.",
      ),

    description: z
      .string()
      .optional()
      .or(z.literal("")),

    icon: z
      .string()
      .trim()
      .min(
        1,
        "Icon is required.",
      )
      .default("🚨"),

    imageUrl: z
      .string()
      .optional()
      .or(z.literal("")),

    color: z
      .string()
      .trim()
      .max(20, "Color must be 20 characters or less.")
      .optional()
      .or(z.literal("")),

    priority: z
      .number({
        invalid_type_error: "Priority must be a number.",
      })
      .int("Priority must be a whole number.")
      .min(0, "Priority cannot be negative.")
      .default(0),

    // ==========================================================
    // STATUS
    // ==========================================================

    isActive: z
      .boolean()
      .default(true),
  });

// ============================================================
// FORM TYPE
// ============================================================

export type EmergencyCategoryFormValues =
  z.infer<
    typeof emergencyCategorySchema
  >;