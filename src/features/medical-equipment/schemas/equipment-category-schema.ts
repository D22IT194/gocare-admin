import { z } from 'zod';

// ============================================================
// EQUIPMENT CATEGORY SCHEMA
// ============================================================

export const equipmentCategorySchema =
  z.object({
    // ==========================================================
    // NAME
    // ==========================================================

    name: z
      .string()
      .trim()
      .min(
        1,
        'Category name is required.',
      )
      .max(
        100,
        'Category name must be 100 characters or less.',
      ),

    // ==========================================================
    // SLUG
    // ==========================================================

    slug: z
      .string()
      .trim()
      .min(
        1,
        'Slug is required.',
      )
      .max(
        100,
        'Slug must be 100 characters or less.',
      )
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Slug can only contain lowercase letters, numbers, and hyphens.',
      ),

    // ==========================================================
    // DESCRIPTION
    // ==========================================================

    description: z
      .string()
      .trim()
      .max(
        500,
        'Description must be 500 characters or less.',
      )
      .optional()
      .or(z.literal('')),

    // ==========================================================
    // IMAGE
    // ==========================================================

    imageUrl: z
      .string()
      .trim()
      .optional()
      .or(z.literal('')),

    // ==========================================================
    // SORT ORDER
    // ==========================================================

    sortOrder: z
      .number()
      .int(
        'Sort order must be a whole number.',
      )
      .min(
        0,
        'Sort order cannot be negative.',
      )
      .default(0),

    // ==========================================================
    // STATUS
    // ==========================================================

    isActive:
      z.boolean().default(true),
  });

// ============================================================
// FORM VALUES
// ============================================================

export type EquipmentCategoryFormValues =
  z.infer<
    typeof equipmentCategorySchema
  >;