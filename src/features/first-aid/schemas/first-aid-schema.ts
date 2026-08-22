import { z } from "zod";

// ============================================================
// VIDEO
// ============================================================

export const firstAidVideoSchema =
  z.object({
    id: z.string(),

    title: z
      .string()
      .trim()
      .min(
        1,
        "Video title is required.",
      ),

    description:
      z
        .string()
        .optional()
        .or(z.literal("")),

    url: z
      .string()
      .trim()
      .min(
        1,
        "Video URL is required.",
      ),

    thumbnailUrl:
      z
        .string()
        .optional()
        .or(z.literal("")),

    platform:
      z
        .enum([
          "youtube",
          "vimeo",
          "other",
        ])
        .default("other"),

    durationSeconds:
      z
        .number()
        .nullable()
        .optional(),

    isActive:
      z.boolean().default(true),
  });

// ============================================================
// STEP IMAGE
// ============================================================

export const firstAidStepImageSchema =
  z.object({
    id: z.string(),

    stepIndex:
      z
        .number()
        .int()
        .min(
          0,
          "Invalid step index.",
        ),

    imageUrl:
      z
        .string()
        .trim()
        .min(
          1,
          "Step image URL is required.",
        ),

    caption:
      z
        .string()
        .optional()
        .or(z.literal("")),
  });

// ============================================================
// DOCTOR RECOMMENDATION
// ============================================================

export const doctorRecommendationSchema =
  z.object({
    doctorId: z
      .string()
      .trim()
      .min(1, "Doctor is required."),
    doctorName: z.string().optional().or(z.literal("")),
    specialityName: z.string().optional().or(z.literal("")),
    profileImageUrl: z.string().optional().or(z.literal("")),
    reason: z.string().optional().or(z.literal("")),
    priority: z.number().int().min(0).default(0),
    isActive: z.boolean().default(true),
  });

export const hospitalRecommendationSchema =
  z.object({
    hospitalId: z
      .string()
      .trim()
      .min(1, "Hospital is required."),
    hospitalName: z.string().optional().or(z.literal("")),
    city: z.string().optional().or(z.literal("")),
    typeName: z.string().optional().or(z.literal("")),
    reason: z.string().optional().or(z.literal("")),
    priority: z.number().int().min(0).default(0),
    isActive: z.boolean().default(true),
  });

// ============================================================
// PRODUCT
// ============================================================

export const firstAidProductSchema =
  z.object({
    id: z.string(),

    name:
      z
        .string()
        .trim()
        .min(
          1,
          "Product name is required.",
        ),

    description:
      z
        .string()
        .optional()
        .or(z.literal("")),

    imageUrl:
      z
        .string()
        .optional()
        .or(z.literal("")),

    productUrl:
      z
        .string()
        .optional()
        .or(z.literal("")),

    affiliateUrl:
      z
        .string()
        .optional()
        .or(z.literal("")),

    affiliateLabel:
      z
        .string()
        .optional()
        .or(z.literal("")),

    price:
      z
        .number()
        .nullable()
        .optional(),

    priority:
      z
        .number()
        .int()
        .min(0)
        .default(0),

    isActive:
      z.boolean().default(true),
  });

// ============================================================
// FIRST AID FORM
// ============================================================

export const firstAidSchema =
  z.object({
    // ==========================================================
    // BASIC
    // ==========================================================

    title:
      z
        .string()
        .trim()
        .min(
          1,
          "Title is required.",
        )
        .max(
          150,
          "Title must be 150 characters or less.",
        ),

    slug:
      z
        .string()
        .trim()
        .min(
          1,
          "Slug is required.",
        )
        .max(
          180,
          "Slug must be 180 characters or less.",
        )
        .regex(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
          "Slug can only contain lowercase letters, numbers and hyphens.",
        ),

    description:
      z
        .string()
        .trim()
        .min(
          1,
          "Description is required.",
        ),

    icon:
      z
        .string()
        .trim()
        .min(
          1,
          "Icon is required.",
        )
        .default("🩹"),

    imageUrl:
      z
        .string()
        .optional()
        .or(z.literal("")),

    // ==========================================================
    // CATEGORY
    // ==========================================================

    categoryId:
      z
        .string()
        .trim()
        .min(
          1,
          "Category is required.",
        ),

    // ==========================================================
    // CONTENT
    // ==========================================================

    requiredItems:
      z
        .array(
          z
            .string()
            .trim()
            .min(
              1,
              "Required item cannot be empty.",
            ),
        )
        .default([]),

    /*
     * IMPORTANT:
     * Keep steps as string[] for Flutter compatibility.
     */
    steps:
      z
        .array(
          z
            .string()
            .trim()
            .min(
              1,
              "Step cannot be empty.",
            ),
        )
        .min(
          1,
          "At least one step is required.",
        ),

    doNot:
      z
        .array(
          z
            .string()
            .trim()
            .min(
              1,
              "Warning cannot be empty.",
            ),
        )
        .default([]),

    whenToCallEmergency:
      z
        .string()
        .trim()
        .min(
          1,
          "Emergency guidance is required.",
        ),

    // ==========================================================
    // MEDIA
    // ==========================================================

    videos:
      z
        .array(
          firstAidVideoSchema,
        )
        .default([]),

    stepImages:
      z
        .array(
          firstAidStepImageSchema,
        )
        .default([]),

    // ==========================================================
    // MEDICAL
    // ==========================================================

    doctorRecommendations:
      z
        .array(
          doctorRecommendationSchema,
        )
        .default([]),

    hospitalRecommendations:
      z
        .array(
          hospitalRecommendationSchema,
        )
        .default([]),

    // ==========================================================
    // PRODUCTS
    // ==========================================================

    products:
      z
        .array(
          firstAidProductSchema,
        )
        .default([]),

    // ==========================================================
    // ADMIN
    // ==========================================================

    isActive:
      z
        .boolean()
        .default(true),

    isFeatured:
      z
        .boolean()
        .default(false),

    publishedAt:
      z
        .string()
        .optional()
        .or(z.literal("")),
  });

// ============================================================
// FORM TYPE
// ============================================================

export type FirstAidFormValues =
  z.infer<
    typeof firstAidSchema
  >;