import { z } from "zod";

// ============================================================
// NOTIFICATION TYPE SCHEMA
// ============================================================

export const notificationTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100, "Name must be 100 characters or less."),

  code: z
    .string()
    .trim()
    .min(2, "Code must be at least 2 characters.")
    .max(50, "Code must be 50 characters or less.")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      'Code can only contain letters, numbers, hyphens, or underscores (e.g. "medicine" or "firstAid").',
    ),

  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or less.")
    .optional()
    .or(z.literal("")),

  icon: z.string().trim().optional().or(z.literal("")),

  color: z.string().trim().optional().or(z.literal("")),

  isActive: z.boolean().default(true),
});

export type NotificationTypeFormValues = z.infer<typeof notificationTypeSchema>;
