// ============================================================
// NOTIFICATION TYPE MODEL
// ============================================================

export type NotificationTypeItem = {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
  isSystem?: boolean;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type NotificationTypeListResponse = {
  success: boolean;
  data: NotificationTypeItem[];
  total: number;
  message?: string;
};

export type GetNotificationTypesParams = {
  search?: string;
  active?: boolean;
};

export type NotificationTypeInput = {
  name: string;
  code: string;
  description?: string;
  icon?: string;
  color?: string;
  isActive?: boolean;
};

// ============================================================
// DEFAULT SEED TYPES (MATCHING FLUTTER ENUM + EXTENSIONS)
// ============================================================

export const DEFAULT_NOTIFICATION_TYPES: Array<
  Omit<NotificationTypeItem, "id" | "createdAt" | "updatedAt">
> = [
  {
    name: "General",
    code: "general",
    description: "General announcements and platform updates",
    icon: "bell",
    color: "blue",
    isSystem: true,
    isActive: true,
  },
  {
    name: "Emergency",
    code: "emergency",
    description: "Critical emergency alerts and contact updates",
    icon: "siren",
    color: "red",
    isSystem: true,
    isActive: true,
  },
  {
    name: "Appointment",
    code: "appointment",
    description: "Doctor appointments and consultation reminders",
    icon: "calendar",
    color: "purple",
    isSystem: true,
    isActive: true,
  },
  {
    name: "Doctor",
    code: "doctor",
    description: "New doctor profiles and availability updates",
    icon: "stethoscope",
    color: "teal",
    isSystem: true,
    isActive: true,
  },
  {
    name: "Hospital",
    code: "hospital",
    description: "Healthcare facilities and hospital announcements",
    icon: "hospital",
    color: "indigo",
    isSystem: true,
    isActive: true,
  },
  {
    name: "Health",
    code: "health",
    description: "Health tips, reminders, and medical advice",
    icon: "heart",
    color: "rose",
    isSystem: true,
    isActive: true,
  },
  {
    name: "First Aid",
    code: "firstAid",
    description: "First aid procedures, emergency guides, and tips",
    icon: "cross",
    color: "emerald",
    isSystem: true,
    isActive: true,
  },
  {
    name: "Health Blog",
    code: "blog",
    description: "New health blogs, medical articles, and stories",
    icon: "newspaper",
    color: "amber",
    isSystem: true,
    isActive: true,
  },
  {
    name: "Recommendation",
    code: "recommendation",
    description: "Personalized healthcare and product recommendations",
    icon: "thumbsUp",
    color: "cyan",
    isSystem: true,
    isActive: true,
  },
  {
    name: "System",
    code: "system",
    description: "System maintenance, policies, and terms updates",
    icon: "settings",
    color: "slate",
    isSystem: true,
    isActive: true,
  },
  {
    name: "Medicine",
    code: "medicine",
    description: "New medicines, dosages, and pharmacy updates",
    icon: "pill",
    color: "blue",
    isSystem: false,
    isActive: true,
  },
  {
    name: "Medical Equipment",
    code: "medicalEquipment",
    description: "Medical supplies, equipment, and devices",
    icon: "package",
    color: "purple",
    isSystem: false,
    isActive: true,
  },
  {
    name: "App Update",
    code: "appUpdate",
    description: "New app version releases and feature announcements",
    icon: "sparkles",
    color: "emerald",
    isSystem: false,
    isActive: true,
  },
];
