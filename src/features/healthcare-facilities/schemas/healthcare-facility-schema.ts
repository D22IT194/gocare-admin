import {
  z,
} from 'zod';

// ============================================================
// FACILITY SCHEMA
// ============================================================

export const healthcareFacilitySchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(
        2,
        'Facility name is required.',
      )
      .max(
        150,
        'Facility name is too long.',
      ),

    type: z
      .string()
      .trim()
      .min(1, 'Facility type is required.'),

    typeId: z
      .string()
      .trim()
      .min(1, 'Facility type is required.'),

    typeName: z
      .string()
      .trim()
      .min(1, 'Facility type is required.'),

    description: z
      .string()
      .trim()
      .max(
        3000,
        'Description is too long.',
      )
      .optional()
      .or(z.literal('')),

    phone: z
      .string()
      .trim()
      .min(
        5,
        'Phone number is required.',
      )
      .max(
        30,
        'Phone number is too long.',
      ),

    email: z
      .string()
      .trim()
      .email(
        'Enter a valid email address.',
      )
      .optional()
      .or(z.literal('')),

    website: z
      .string()
      .trim()
      .url(
        'Enter a valid website URL.',
      )
      .optional()
      .or(z.literal('')),

    address: z
      .string()
      .trim()
      .min(
        5,
        'Address is required.',
      )
      .max(
        500,
        'Address is too long.',
      ),

    city: z
      .string()
      .trim()
      .min(
        2,
        'City is required.',
      )
      .max(
        100,
        'City is too long.',
      ),

    latitude: z
      .number()
      .min(
        -90,
        'Latitude must be between -90 and 90.',
      )
      .max(
        90,
        'Latitude must be between -90 and 90.',
      ),

    longitude: z
      .number()
      .min(
        -180,
        'Longitude must be between -180 and 180.',
      )
      .max(
        180,
        'Longitude must be between -180 and 180.',
      ),

    logoUrl: z
      .string()
      .trim()
      .url(
        'Enter a valid image URL.',
      )
      .optional()
      .or(z.literal('')),

    coverImageUrl: z
      .string()
      .trim()
      .url(
        'Enter a valid image URL.',
      )
      .optional()
      .or(z.literal('')),

    isActive: z
      .boolean(),

    isVerified: z
      .boolean(),

    isFeatured: z
      .boolean(),

    isSponsored: z
      .boolean(),

    isEmergencyAvailable: z
      .boolean(),

    isOpen24Hours: z
      .boolean(),

    publishedAt: z
      .string()
      .trim()
      .optional()
      .or(z.literal('')),
  });

// ============================================================
// TYPES
// ============================================================

export type HealthcareFacilityFormValues =
  z.infer<
    typeof healthcareFacilitySchema
  >;