import { z } from 'zod';

// ============================================================
// FACILITY DOCTOR ASSIGNMENT SCHEMA
// ============================================================

export const facilityDoctorSchema =
  z.object({
    // ==========================================================
    // DOCTOR
    // ==========================================================

    doctorId: z
      .string()
      .trim()
      .min(
        1,
        'Doctor is required.',
      ),

    // ==========================================================
    // DEPARTMENT
    // ==========================================================

    departmentId: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform(
        (value) =>
          value === ''
            ? null
            : value ?? null,
      ),

    // ==========================================================
    // DISPLAY ORDER
    // ==========================================================

    displayOrder: z
      .number({
        error:
          'Display order is required.',
      })
      .int(
        'Display order must be a whole number.',
      )
      .min(
        0,
        'Display order cannot be negative.',
      )
      .default(0),

    // ==========================================================
    // STATUS
    // ==========================================================

    isActive:
      z.boolean().default(true),

    // ==========================================================
    // PROMOTION
    // ==========================================================

    isFeatured:
      z.boolean().default(false),

    isSponsored:
      z.boolean().default(false),

    // ==========================================================
    // PROMOTION LABEL
    // ==========================================================

    promotionLabel: z
      .string()
      .trim()
      .max(
        100,
        'Promotion label must be 100 characters or less.',
      )
      .nullable()
      .optional()
      .transform(
        (value) =>
          value === ''
            ? null
            : value ?? null,
      ),

    // ==========================================================
    // PROMOTION START
    // ==========================================================

    promotionStartDate: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform(
        (value) =>
          value === ''
            ? null
            : value ?? null,
      ),

    // ==========================================================
    // PROMOTION END
    // ==========================================================

    promotionEndDate: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform(
        (value) =>
          value === ''
            ? null
            : value ?? null,
      ),
  });

// ============================================================
// FORM VALUES
// ============================================================

export type FacilityDoctorFormValues =
  z.infer<
    typeof facilityDoctorSchema
  >;

// ============================================================
// ASSIGN DOCTOR SCHEMA
// ============================================================

export const assignFacilityDoctorSchema =
  facilityDoctorSchema.pick({
    doctorId: true,
    departmentId: true,
    displayOrder: true,
    isActive: true,
    isFeatured: true,
    isSponsored: true,
    promotionLabel: true,
    promotionStartDate: true,
    promotionEndDate: true,
  });

// ============================================================
// ASSIGN DOCTOR FORM VALUES
// ============================================================

export type AssignFacilityDoctorFormValues =
  z.infer<
    typeof assignFacilityDoctorSchema
  >;

// ============================================================
// PROMOTION SCHEMA
// ============================================================

export const facilityDoctorPromotionSchema =
  z.object({
    isFeatured:
      z.boolean().default(false),

    isSponsored:
      z.boolean().default(false),

    promotionLabel: z
      .string()
      .trim()
      .max(
        100,
        'Promotion label must be 100 characters or less.',
      )
      .nullable()
      .optional()
      .transform(
        (value) =>
          value === ''
            ? null
            : value ?? null,
      ),

    promotionStartDate: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform(
        (value) =>
          value === ''
            ? null
            : value ?? null,
      ),

    promotionEndDate: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform(
        (value) =>
          value === ''
            ? null
            : value ?? null,
      ),
  });

// ============================================================
// PROMOTION FORM VALUES
// ============================================================

export type FacilityDoctorPromotionFormValues =
  z.infer<
    typeof facilityDoctorPromotionSchema
  >;