import { z } from "zod";

// ============================================================
// EMERGENCY CONTACT SCHEMA
// ============================================================

export const emergencyContactSchema =
  z.object({
    // ==========================================================
    // BASIC INFORMATION
    // ==========================================================

    name: z
      .string()
      .trim()
      .min(
        1,
        "Emergency contact name is required.",
      )
      .max(
        150,
        "Name must be 150 characters or less.",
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

    // ==========================================================
    // CATEGORY
    // ==========================================================

    categoryId: z
      .string()
      .trim()
      .min(
        1,
        "Emergency category is required.",
      ),

    // ==========================================================
    // PHONE
    // ==========================================================

    phoneNumber: z
      .string()
      .trim()
      .min(
        1,
        "Phone number is required.",
      )
      .max(
        30,
        "Phone number is too long.",
      ),

    alternatePhoneNumber: z
      .string()
      .optional()
      .or(z.literal("")),

    // ==========================================================
    // LOCATION / WEBSITE
    // ==========================================================

    address: z
      .string()
      .optional()
      .or(z.literal("")),

    websiteUrl: z
      .string()
      .optional()
      .or(z.literal("")),

    // ==========================================================
    // AVAILABILITY
    // ==========================================================

    available24x7: z
      .boolean()
      .default(true),

    // ==========================================================
    // ADMIN
    // ==========================================================

    isActive: z
      .boolean()
      .default(true),

    isFeatured: z
      .boolean()
      .default(false),

    priority: z
      .number()
      .int()
      .min(
        0,
        "Priority cannot be negative.",
      )
      .default(0),

    publishedAt: z
      .string()
      .trim()
      .optional()
      .or(z.literal("")),
  });

// ============================================================
// FORM TYPE
// ============================================================

export type EmergencyContactFormValues =
  z.infer<
    typeof emergencyContactSchema
  >;