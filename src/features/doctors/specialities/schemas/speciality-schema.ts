import { z } from 'zod';

// ============================================================
// DOCTOR SPECIALITY SCHEMA
// ============================================================

export const doctorSpecialitySchema =
  z.object({
    // ==========================================================
    // BASIC INFORMATION
    // ==========================================================

    name: z
      .string()
      .trim()
      .min(
        1,
        'Speciality name is required.',
      )
      .max(
        100,
        'Speciality name must be 100 characters or less.',
      ),

    // ==========================================================
    // ICON
    // ==========================================================

    icon: z
      .string()
      .trim()
      .min(
        1,
        'Icon is required.',
      )
      .max(
        100,
        'Icon name must be 100 characters or less.',
      ),

    // ==========================================================
    // ORDERING
    // ==========================================================

    sortOrder: z
      .number({
        error: 'Sort order is required.',
      })
      .int(
        'Sort order must be a whole number.',
      )
      .min(
        0,
        'Sort order cannot be negative.',
      ),

    // ==========================================================
    // STATUS
    // ==========================================================

    isActive:
      z.boolean().default(true),
  });

// ============================================================
// FORM VALUES
// ============================================================

export type DoctorSpecialityFormValues =
  z.infer<
    typeof doctorSpecialitySchema
  >;