'use client';

import {
  ArrowLeft,
  Stethoscope,
} from 'lucide-react';

import {
  useParams,
  useRouter,
} from 'next/navigation';

import {
  useEffect,
  useState,
} from 'react';

import {
  toast,
} from 'sonner';

import { AdminPageSkeleton } from '@/components/common/skeleton';
import {
  DoctorForm,
} from '@/features/doctors/components/doctor-form';

import {
  useDoctorSpecialities,
} from '@/features/doctors/hooks/use-doctor-specialities';

import {
  getDoctor,
  updateDoctor,
} from '@/features/doctors/services/doctor-service';

import {
  getHealthcareFacilities,
} from '@/features/healthcare-facilities/services/healthcare-facility-service';

import type {
  HealthcareFacility,
} from '@/features/healthcare-facilities/types/healthcare-facility';

import type {
  Doctor,
  DoctorUpdateInput,
} from '@/features/doctors/types/doctor';

import type {
  DoctorFormValues,
} from '@/features/doctors/schemas/doctor-schema';

// ============================================================
// PAGE
// ============================================================

export default function EditDoctorPage() {
  const router = useRouter();

  const params = useParams<{
    doctorId: string;
  }>();

  const doctorId = params.doctorId;

  // ==========================================================
  // DOCTOR STATE
  // ==========================================================

  const [
    doctor,
    setDoctor,
  ] = useState<Doctor | null>(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  const [
    facilities,
    setFacilities,
  ] = useState<HealthcareFacility[]>([]);

  // ==========================================================
  // SPECIALITIES
  // ==========================================================

  const {
    specialities = [],
    loading: specialitiesLoading,
  } = useDoctorSpecialities();

  // ==========================================================
  // LOAD DOCTOR
  // ==========================================================

  useEffect(() => {
    if (!doctorId) {
      return;
    }

    let mounted = true;

    const loadDoctor = async () => {
      try {
        setLoading(true);
        setError(null);

        const [data, facilityResponse] = await Promise.all([
          getDoctor(doctorId),
          getHealthcareFacilities({
            page: 1,
            pageSize: 100,
          }),
        ]);

        if (!mounted) {
          return;
        }

        setDoctor(data);
        setFacilities(
          Array.isArray(facilityResponse.data)
            ? facilityResponse.data
            : [],
        );
      } catch (error) {
        console.error(
          'Failed to load doctor:',
          error,
        );

        if (!mounted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : 'Unable to load doctor.',
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void loadDoctor();

    return () => {
      mounted = false;
    };
  }, [
    doctorId,
  ]);

  // ==========================================================
  // UPDATE DOCTOR
  // ==========================================================

  const handleSubmit = async (
    values: DoctorFormValues,
  ) => {
    if (!doctorId) {
      return;
    }

    try {
      setSubmitting(true);

      const payload: DoctorUpdateInput = {
        name: values.name,
        specialityId:
          values.specialityId,
        specialityName:
          values.specialityName,
        qualification:
          values.qualification,
        experienceYears:
          values.experienceYears,
        about: values.about,
        profileImageUrl:
          values.profileImageUrl,
        phone: values.phone,
        clinicName:
          values.clinicName,
        clinicAddress:
          values.clinicAddress,
        latitude:
          values.latitude,
        longitude:
          values.longitude,
        consultationFee:
          values.consultationFee,
        facilityIds:
          values.facilityIds,
        isVerified:
          values.isVerified,
        isFeatured:
          values.isFeatured,
        isSponsored:
          values.isSponsored,
        isActive:
          values.isActive,
      };

      await updateDoctor(
        doctorId,
        payload,
      );

      toast.success(
        'Doctor updated successfully.',
      );

      router.push(
        `/doctors/${doctorId}`,
      );

      router.refresh();
    } catch (error) {
      console.error(
        'Failed to update doctor:',
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to update doctor.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (
    loading ||
    specialitiesLoading
  ) {
    return <AdminPageSkeleton variant="form" />;
  }

  // ==========================================================
  // ERROR
  // ==========================================================

  if (error || !doctor) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">

        <div className="mx-auto max-w-4xl">

          <button
            type="button"
            onClick={() =>
              router.push(
                '/doctors',
              )
            }
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft
              size={17}
            />

            Back to Doctors
          </button>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Stethoscope
                size={22}
              />
            </div>

            <p className="mt-4 font-semibold text-red-800">
              Unable to load doctor
            </p>

            <p className="mt-2 text-sm text-red-600">
              {error ??
                'Doctor not found.'}
            </p>

            <button
              type="button"
              onClick={() =>
                router.push(
                  '/doctors',
                )
              }
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Back to Doctors
            </button>

          </div>

        </div>

      </div>
    );
  }

  // ==========================================================
  // FORM
  // ==========================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-5xl">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6">

          <button
            type="button"
            onClick={() =>
              router.push(
                `/doctors/${doctor.id}`,
              )
            }
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft
              size={17}
            />

            Back to Doctor
          </button>

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

              <Stethoscope
                size={22}
              />

            </div>

            <div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Edit Doctor
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Update doctor information,
                visibility and promotion settings.
              </p>

            </div>

          </div>

        </div>

        {/* ================================================== */}
        {/* FORM */}
        {/* ================================================== */}

        <DoctorForm
          mode="edit"

          initialData={
            doctor
          }

          specialities={
            specialities
          }

          facilities={
            facilities
          }

          onSubmit={
            handleSubmit
          }

          onCancel={() =>
            router.push(
              `/doctors/${doctor.id}`,
            )
          }

          submitting={
            submitting
          }
        />

      </div>

    </div>
  );
}