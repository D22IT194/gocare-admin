import type { LucideIcon } from 'lucide-react';

import {
  AlertTriangle,
  BellRing,
  Building2,
  ClipboardList,
  Cross,
  FileText,
  HeartPulse,
  LayoutDashboard,
  Pill,
  Settings,
  ShoppingBag,
  Stethoscope,
  Users,
} from 'lucide-react';

// ============================================================
// TYPES
// ============================================================

export type AdminNavigationSubItem = {
  label: string;
  href: string;
  badge?: string;
};

export type AdminNavigationItem = {
  label: string;
  href?: string;
  icon: LucideIcon;
  badge?: string;
  children?: AdminNavigationSubItem[];
};

export type AdminNavigationSection = {
  label: string;
  items: AdminNavigationItem[];
};

// ============================================================
// ADMIN NAVIGATION
// ============================================================

export const adminNavigation: AdminNavigationSection[] = [
  // ============================================================
  // 1. OVERVIEW
  // ============================================================

  {
    label: 'OVERVIEW',

    items: [
      {
        label: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
      },
    ],
  },

  // ============================================================
  // 2. USERS & NOTIFICATIONS
  // ============================================================

  {
    label: 'USERS & NOTIFICATIONS',

    items: [
      {
        label: 'Users Directory',
        href: '/users',
        icon: Users,
      },

      {
        label: 'Notifications',
        icon: BellRing,

        children: [
          {
            label: 'All Notifications',
            href: '/notifications',
          },

          {
            label: 'New Notification',
            href: '/notifications/new',
          },

          {
            label: 'Notification Types',
            href: '/notifications/types',
          },
        ],
      },
    ],
  },

  // ============================================================
  // 3. CONTENT
  // ============================================================

  {
    label: 'CONTENT',

    items: [
      // ----------------------------------------------------------
      // HEALTH BLOGS
      // ----------------------------------------------------------

      {
        label: 'Health Blogs',
        icon: FileText,

        children: [
          {
            label: 'All Blogs',
            href: '/content/blogs',
          },

          {
            label: 'Blog Categories',
            href: '/content/blogs/categories',
          },
        ],
      },

      // ----------------------------------------------------------
      // EMERGENCY CONTACTS
      // ----------------------------------------------------------

      {
        label: 'Emergency Contacts',
        icon: AlertTriangle,

        children: [
          {
            label: 'Emergency Numbers',
            href: '/emergency',
          },

          {
            label: 'Emergency Categories',
            href: '/emergency/categories',
          },
        ],
      },

      // ----------------------------------------------------------
      // FIRST AID GUIDES
      // ----------------------------------------------------------

      {
        label: 'First Aid Guides',
        icon: Cross,

        children: [
          {
            label: 'All First Aid',
            href: '/first-aid',
          },

          {
            label: 'First Aid Categories',
            href: '/first-aid/categories',
          },
        ],
      },
    ],
  },

  // ============================================================
  // 4. HEALTHCARE
  // ============================================================

  {
    label: 'HEALTHCARE',

    items: [
      // ----------------------------------------------------------
      // DOCTORS
      // ----------------------------------------------------------

      {
        label: 'Doctors',
        icon: Stethoscope,

        children: [
          {
            label: 'All Doctors',
            href: '/doctors',
          },

          {
            label: 'Doctor Specialities',
            href: '/doctors/specialities',
          },
        ],
      },

      // ----------------------------------------------------------
      // FACILITIES
      // ----------------------------------------------------------

      {
        label: 'Facilities',
        icon: Building2,

        children: [
          {
            label: 'Healthcare Facilities',
            href: '/healthcare/facilities',
          },

          {
            label: 'Facility Types',
            href: '/healthcare/facility-types',
          },
        ],
      },

      // ----------------------------------------------------------
      // MEDICINES
      // ----------------------------------------------------------

      {
        label: 'Medicines',
        icon: Pill,

        children: [
          {
            label: 'Medicine Catalog',
            href: '/medicines',
          },

          {
            label: 'Medicine Categories',
            href: '/medicines/categories',
          },
        ],
      },

      // ----------------------------------------------------------
      // MEDICAL EQUIPMENT
      // ----------------------------------------------------------

      {
        label: 'Medical Equipment',
        icon: HeartPulse,

        children: [
          {
            label: 'All Equipment',
            href: '/medical-equipment',
          },

          {
            label: 'Equipment Categories',
            href: '/medical-equipment/categories',
          },
        ],
      },
    ],
  },

  // ============================================================
  // 5. BUSINESS
  // ============================================================

  {
    label: 'BUSINESS',

    items: [
      {
        label: 'Operations',
        href: '/operations',
        icon: ClipboardList,
      },

      {
        label: 'Affiliate Products',
        href: '/affiliate',
        icon: ShoppingBag,
      },
    ],
  },

  // ============================================================
  // 6. SYSTEM
  // ============================================================

  {
    label: 'SYSTEM',

    items: [
      {
        label: 'Settings & Profile',
        href: '/settings',
        icon: Settings,
      },
    ],
  },
];