import { z } from "zod";

import {
  ATTACHMENT_TYPES,
  NOTIFICATION_AUDIENCES,
} from "../types/notification";

// ============================================================
// AFFILIATE PRODUCT SCHEMA
// ============================================================

export const notificationAffiliateProductSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Product title is required.")
    .max(120, "Product title is too long."),
  description: z
    .string()
    .trim()
    .max(300)
    .nullable()
    .optional()
    .or(z.literal("")),
  imageUrl: z.string().trim().nullable().optional().or(z.literal("")),
  productUrl: z.string().trim().nullable().optional().or(z.literal("")),
  affiliateUrl: z.string().trim().nullable().optional().or(z.literal("")),
  buttonText: z.string().trim().max(40).nullable().optional().or(z.literal("")),
  price: z.string().trim().max(50).nullable().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

// ============================================================
// ATTACHMENT SCHEMA
// ============================================================

export const notificationAttachmentSchema = z.object({
  type: z.enum(ATTACHMENT_TYPES),
  id: z.string().trim().max(100).nullable().optional().or(z.literal("")),
  title: z.string().trim().max(150).nullable().optional().or(z.literal("")),
  subtitle: z.string().trim().max(150).nullable().optional().or(z.literal("")),
  imageUrl: z.string().trim().nullable().optional().or(z.literal("")),
  url: z.string().trim().nullable().optional().or(z.literal("")),
  version: z.string().trim().max(50).nullable().optional().or(z.literal("")),
  actionText: z.string().trim().max(50).nullable().optional().or(z.literal("")),
});

// ============================================================
// CREATE / UPDATE SCHEMA
// ============================================================

export const notificationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(120, "Title must be 120 characters or less."),

  message: z
    .string()
    .trim()
    .min(3, "Message must be at least 3 characters.")
    .max(500, "Message must be 500 characters or less."),

  type: z
    .string()
    .trim()
    .min(1, "Notification type is required."),

  typeName: z.string().trim().nullable().optional().or(z.literal("")),
  typeIcon: z.string().trim().nullable().optional().or(z.literal("")),
  typeColor: z.string().trim().nullable().optional().or(z.literal("")),

  imageUrl: z.string().trim().nullable().optional().or(z.literal("")),
  videoUrl: z.string().trim().nullable().optional().or(z.literal("")),

  affiliateProduct: notificationAffiliateProductSchema.nullable().optional(),
  attachment: notificationAttachmentSchema.nullable().optional(),

  targetId: z
    .string()
    .trim()
    .max(100, "Target ID is too long.")
    .nullable()
    .optional()
    .or(z.literal("")),

  audience: z.enum(NOTIFICATION_AUDIENCES),

  isActive: z.boolean(),

  publishedAt: z.string().trim().nullable().optional().or(z.literal("")),
});

export type NotificationFormValues = z.infer<typeof notificationSchema>;
