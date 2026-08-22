// ============================================================
// NOTIFICATION AUDIENCE
// ============================================================

export const NOTIFICATION_AUDIENCES = ['all', 'android', 'ios'] as const;

export type NotificationAudience = (typeof NOTIFICATION_AUDIENCES)[number];

export const NOTIFICATION_AUDIENCE_LABELS: Record<
  NotificationAudience,
  string
> = {
  all: 'All Users',
  android: 'Android Users',
  ios: 'iOS Users',
};

// ============================================================
// BUILT-IN TYPES (FOR FALLBACK DISPLAY)
// ============================================================

export const NOTIFICATION_TYPES = [
  'general',
  'emergency',
  'appointment',
  'doctor',
  'hospital',
  'health',
  'firstAid',
  'blog',
  'recommendation',
  'system',
  'medicine',
  'medicalEquipment',
  'appUpdate',
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number] | string;

export const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  general: 'General',
  emergency: 'Emergency',
  appointment: 'Appointment',
  doctor: 'Doctor',
  hospital: 'Hospital',
  health: 'Health',
  firstAid: 'First Aid',
  blog: 'Health Blog',
  recommendation: 'Recommendation',
  system: 'System',
  medicine: 'Medicine',
  medicalEquipment: 'Medical Equipment',
  appUpdate: 'App Update',
};

export function getNotificationTypeLabel(type: string): string {
  if (!type) return 'General';
  return NOTIFICATION_TYPE_LABELS[type] ?? type;
}

// ============================================================
// ATTACHMENT TYPES
// ============================================================

export const ATTACHMENT_TYPES = [
  'none',
  'blog',
  'first_aid',
  'medicine',
  'emergency_contact',
  'medical_equipment',
  'doctor',
  'healthcare_facility',
  'app_update',
  'custom_url',
] as const;

export type NotificationAttachmentType = (typeof ATTACHMENT_TYPES)[number];

export const ATTACHMENT_TYPE_LABELS: Record<
  NotificationAttachmentType,
  string
> = {
  none: 'No Attachment',
  blog: 'Health Blog',
  first_aid: 'First Aid Guide',
  medicine: 'Medicine',
  emergency_contact: 'Emergency Contact',
  medical_equipment: 'Medical Equipment',
  doctor: 'Doctor Profile',
  healthcare_facility: 'Healthcare Facility',
  app_update: 'New App Version Update',
  custom_url: 'External Web Link',
};

export type NotificationAttachment = {
  type: NotificationAttachmentType;
  id?: string | null;
  title?: string | null;
  subtitle?: string | null;
  imageUrl?: string | null;
  url?: string | null;
  version?: string | null;
  actionText?: string | null;
};

// ============================================================
// AFFILIATE PRODUCT
// ============================================================

export type NotificationAffiliateProduct = {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  productUrl?: string | null;
  affiliateUrl?: string | null;
  buttonText?: string | null;
  price?: string | null;
  isActive: boolean;
};

// ============================================================
// MAIN NOTIFICATION MODEL
// ============================================================

export type AdminNotification = {
  id: string;

  title: string;

  message: string;

  type: string;

  typeName?: string | null;

  typeIcon?: string | null;

  typeColor?: string | null;

  /** Photo URL (linked or uploaded from device). */
  imageUrl?: string | null;

  /** Video URL (linked or uploaded from device). */
  videoUrl?: string | null;

  /** Optional affiliate product card / button. */
  affiliateProduct?: NotificationAffiliateProduct | null;

  /** Attached content (blog, medicine, doctor, first aid, app update...). */
  attachment?: NotificationAttachment | null;

  /** Legacy deep-link target ID (maintained for backwards compatibility). */
  targetId?: string | null;

  audience: NotificationAudience;

  isActive: boolean;

  publishedAt?: string | null;

  createdAt?: string;

  updatedAt?: string;
};

export type NotificationListResponse = {
  success: boolean;
  data: AdminNotification[];
  total: number;
  message?: string;
};

export type NotificationStats = {
  total: number;
  active: number;
  inactive: number;
  thisMonth: number;
};
