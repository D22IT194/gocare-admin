import { z } from 'zod';

export const facilityTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Type name is required.')
    .max(80, 'Type name is too long.'),
  description: z
    .string()
    .trim()
    .max(300, 'Description is too long.')
    .optional()
    .or(z.literal('')),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0),
});

export type FacilityTypeFormValues = z.infer<
  typeof facilityTypeSchema
>;
