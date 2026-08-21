export type FacilityDepartment = {
  id: string;

  facilityId: string;

  name: string;

  description: string;

  doctorIds: string[];

  isActive: boolean;

  createdAt?: string;

  updatedAt?: string;
};

export type FacilityDepartmentInput = {
  name: string;

  description: string;

  doctorIds: string[];

  isActive: boolean;
};