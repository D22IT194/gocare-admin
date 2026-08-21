import type { LucideIcon } from 'lucide-react';

import {
  AlertTriangle,
  Building2,
  ClipboardList,
  FileText,
  HeartPulse,
  LayoutDashboard,
  Pill,
  Settings,
  ShoppingBag,
  Stethoscope,
  Tags,
  Users,
} from 'lucide-react';

export type AdminNavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export type AdminNavigationSection = {
  label: string;
  items: AdminNavigationItem[];
};

export const adminNavigation: AdminNavigationSection[] = [

  // ============================================================
  // MAIN
  // ============================================================

  {
    label: 'MAIN',

    items: [
      {
        label: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
      },
    ],
  },

  // ============================================================
  // USERS
  // ============================================================

  {
    label: 'USERS',

    items: [
      {
        label: 'Users',
        href: '/users',
        icon: Users,
      },
    ],
  },

  // ============================================================
  // CONTENT
  // ============================================================

  {
    label: 'CONTENT',

    items: [

      // ----------------------------------------------------------
      // BLOGS
      // ----------------------------------------------------------

      {
        label: 'Blogs',
        href: '/content/blogs',
        icon: FileText,
      },

      {
        label: 'Blog Categories',
        href: '/content/blogs/categories',
        icon: Tags,
      },

      // ----------------------------------------------------------
      // FIRST AID
      // ----------------------------------------------------------

      {
        label: 'First Aid',
        href: '/first-aid',
        icon: HeartPulse,
      },

      {
        label: 'First Aid Categories',
        href: '/first-aid/categories',
        icon: Tags,
      },

      // ----------------------------------------------------------
      // MEDICINES
      // ----------------------------------------------------------

      {
        label: 'Medicines',
        href: '/medicines',
        icon: Pill,
      },

      {
        label: 'Medicine Categories',
        href: '/medicines/categories',
        icon: Tags,
      },
    ],
  },

  // ============================================================
  // EMERGENCY
  // ============================================================

  {
    label: 'EMERGENCY',

    items: [

      {
        label: 'Emergency Contacts',
        href: '/emergency',
        icon: AlertTriangle,
      },

      {
        label: 'Emergency Categories',
        href: '/emergency/categories',
        icon: Tags,
      },
    ],
  },

  // ============================================================
  // PRODUCTS
  // ============================================================

  {
    label: 'PRODUCTS',

    items: [

      // ----------------------------------------------------------
      // MEDICAL EQUIPMENT
      // ----------------------------------------------------------

      {
        label: 'Medical Equipment',
        href: '/medical-equipment',
        icon: HeartPulse,
      },

      {
        label: 'Equipment Categories',
        href: '/medical-equipment/categories',
        icon: Tags,
      },
    ],
  },

  // ============================================================
  // HEALTHCARE
  // ============================================================

{
  label: 'HEALTHCARE',

  items: [
    {
      label: 'Doctors',
      href: '/doctors',
      icon: Stethoscope,
    },

    {
      label: 'Doctor Specialities',
      href: '/doctors/specialities',
      icon: Tags,
    },

    {
      label: 'Healthcare Facilities',
      href: '/healthcare/facilities',
      icon: Building2,
    },

    {
      label: 'Facility Types',
      href: '/healthcare/facility-types',
      icon: Tags,
    },
  ],
},

  // ============================================================
  // BUSINESS / OPERATIONS
  // ============================================================

  {
    label: 'BUSINESS / OPERATIONS',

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
  // SYSTEM
  // ============================================================

  {
    label: 'SYSTEM',

    items: [

      {
        label: 'Settings',
        href: '/settings',
        icon: Settings,
      },
    ],
  },
];