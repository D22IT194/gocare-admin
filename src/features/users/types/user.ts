export type UserAccountStatus =
  | 'active'
  | 'disabled'
  | 'unknown';

export type UserProfile = {
  name?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  photoUrl?: string | null;
};

export type HealthInformation = {
  dateOfBirth?: string | null;
  gender?: string | null;
  bloodGroup?: string | null;
  height?: number | null;
  weight?: number | null;
  allergies?: string | null;
  medicalConditions?: string | null;
  currentMedications?: string | null;
  emergencyNotes?: string | null;
};

export type EmergencyContact = {
  id: string;
  name?: string | null;
  relationship?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
};

export type AdminUser = {
  id: string;

  profile?: UserProfile | null;

  healthInformation?:
    | HealthInformation
    | null;

  accountStatus?:
    UserAccountStatus;

  createdAt?: string | null;

  updatedAt?: string | null;

  lastSignInAt?: string | null;
};

export type AdminUserDetail = AdminUser;

export type UsersPagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type UsersResponse = {
  users: AdminUser[];
  pagination: UsersPagination;
};