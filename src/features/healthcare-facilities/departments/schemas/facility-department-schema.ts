import { z } from 'zod';

export const facilityDepartmentSchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(
        2,
        'Department name must be at least 2 characters.',
      )
      .max(
        100,
        'Department name cannot exceed 100 characters.',
      ),

    description: z
      .string()
      .trim()
      .max(
        500,
        'Description cannot exceed 500 characters.',
      )
      .default(''),

    doctorIds: z
      .array(
        z.string(),
      )
      .default([]),

    isActive: z
      .boolean()
      .default(true),
  });

export type FacilityDepartmentFormValues =
  z.infer<
    typeof facilityDepartmentSchema
  >;