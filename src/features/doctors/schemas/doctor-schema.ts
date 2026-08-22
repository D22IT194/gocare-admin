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
// DOCTOR SCHEMA
// ============================================================

export const doctorSchema = z.object({
  // ==========================================================
  // BASIC INFORMATION
  // ==========================================================

  name: z
    .string()
    .trim()
    .min(
      1,
      'Doctor name is required.',
    )
    .max(
      150,
      'Doctor name must be 150 characters or less.',
    ),

  specialityId: z
    .string()
    .trim()
    .min(
      1,
      'Speciality is required.',
    ),

  specialityName: z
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

  qualification: z
    .string()
    .trim()
    .min(
      1,
      'Qualification is required.',
    )
    .max(
      250,
      'Qualification must be 250 characters or less.',
    ),

  experienceYears: z
    .number({
      error: 'Experience is required.',
    })
    .int(
      'Experience must be a whole number.',
    )
    .min(
      0,
      'Experience cannot be negative.',
    )
    .max(
      80,
      'Experience cannot exceed 80 years.',
    ),

  about: z
    .string()
    .trim()
    .min(
      1,
      'About doctor is required.',
    )
    .max(
      3000,
      'About doctor must be 3000 characters or less.',
    ),

  // ==========================================================
  // CONTACT
  // ==========================================================

  profileImageUrl: z
    .string()
    .trim()
    .optional()
    .or(z.literal('')),

  phone: z
    .string()
    .trim()
    .min(
      1,
      'Phone number is required.',
    )
    .max(
      30,
      'Phone number must be 30 characters or less.',
    ),

  // ==========================================================
  // CLINIC
  // ==========================================================

  clinicName: z
    .string()
    .trim()
    .min(
      1,
      'Clinic name is required.',
    )
    .max(
      200,
      'Clinic name must be 200 characters or less.',
    ),

  clinicAddress: z
    .string()
    .trim()
    .min(
      1,
      'Clinic address is required.',
    )
    .max(
      500,
      'Clinic address must be 500 characters or less.',
    ),

  // ==========================================================
  // LOCATION
  // ==========================================================

  latitude: z
    .number({
      error: 'Latitude is required.',
    })
    .min(
      -90,
      'Latitude must be between -90 and 90.',
    )
    .max(
      90,
      'Latitude must be between -90 and 90.',
    ),

  longitude: z
    .number({
      error: 'Longitude is required.',
    })
    .min(
      -180,
      'Longitude must be between -180 and 180.',
    )
    .max(
      180,
      'Longitude must be between -180 and 180.',
    ),

  // ==========================================================
  // CONSULTATION
  // ==========================================================

  consultationFee: z
    .number({
      error: 'Consultation fee is required.',
    })
    .min(
      0,
      'Consultation fee cannot be negative.',
    )
    .max(
      1000000,
      'Consultation fee is too high.',
    ),

  // ==========================================================
  // FACILITIES
  // ==========================================================

  facilityIds:
    stringArraySchema,

  // ==========================================================
  // VERIFICATION / VISIBILITY
  // ==========================================================

  isVerified:
    z.boolean().default(false),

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

export type DoctorFormValues =
  z.infer<typeof doctorSchema>;