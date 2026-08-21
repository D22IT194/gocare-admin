export type FacilitySpeciality = {
  id: string;

  facilityId: string;

  specialityId: string;

  specialityName: string;

  specialityDescription?: string;

  doctorIds: string[];

  doctorCount: number;

  isActive: boolean;

  createdAt?: string;

  updatedAt?: string;
};