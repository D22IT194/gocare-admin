import { z } from 'zod';

// ============================================================
// STRING ARRAY
// ============================================================

const stringArraySchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, 'Item cannot be empty.'),
  )
  .default([]);

// ============================================================
// MEDICAL EQUIPMENT SCHEMA
// ============================================================

export const medicalEquipmentSchema =
  z.object({
    // ==========================================================
    // BASIC INFORMATION
    // ==========================================================

    name: z
      .string()
      .trim()
      .min(
        1,
        'Equipment name is required.',
      )
      .max(
        150,
        'Equipment name must be 150 characters or less.',
      ),

    category: z
      .string()
      .trim()
      .min(
        1,
        'Category is required.',
      )
      .max(
        100,
        'Category must be 100 characters or less.',
      ),

    brand: z
      .string()
      .trim()
      .max(
        100,
        'Brand must be 100 characters or less.',
      )
      .optional()
      .or(z.literal('')),

    description: z
      .string()
      .trim()
      .min(
        1,
        'Description is required.',
      )
      .max(
        1000,
        'Description must be 1000 characters or less.',
      ),

    // ==========================================================
    // FEATURES
    // ==========================================================

    features:
      stringArraySchema,

    // ==========================================================
    // USAGE INSTRUCTIONS
    // ==========================================================

    usageInstructions:
      stringArraySchema,

    // ==========================================================
    // CONSIDERATIONS / PRECAUTIONS
    // ==========================================================

    considerations:
      stringArraySchema,

    // ==========================================================
    // IMAGE
    // ==========================================================

    imageUrl: z
      .string()
      .trim()
      .optional()
      .or(z.literal('')),

    affiliateUrl: z
      .string()
      .trim()
      .url('Enter a valid affiliate URL.')
      .optional()
      .or(z.literal('')),

    affiliateLabel: z
      .string()
      .trim()
      .max(
        80,
        'Affiliate label must be 80 characters or less.',
      )
      .optional()
      .or(z.literal('')),

    // ==========================================================
    // FLAGS
    // ==========================================================

    isFeatured:
      z.boolean().default(false),

    isSponsored:
      z.boolean().default(false),

    isActive:
      z.boolean().default(true),

    publishedAt:
      z.string().trim().optional().or(z.literal('')),
  });

// ============================================================
// FORM VALUES
// ============================================================

export type MedicalEquipmentFormValues =
  z.infer<
    typeof medicalEquipmentSchema
  >;