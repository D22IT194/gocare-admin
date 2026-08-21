'use client';

import { useParams, useRouter } from 'next/navigation';

import { useState } from 'react';

import { toast } from 'sonner';

import { AdminPageSkeleton } from '@/components/common/skeleton';
import { FacilityDeleteDialog } from '@/features/healthcare-facilities/components/facility-delete-dialog';
import { FacilityDetailHeader } from '@/features/healthcare-facilities/components/facility-detail-header';
import { FacilityDoctors } from '@/features/healthcare-facilities/components/facility-doctors';
import { FacilityDepartments } from '@/features/healthcare-facilities/components/facility-departments';
import { FacilityLocationCard } from '@/features/healthcare-facilities/components/facility-location-card';
import { FacilityOverview } from '@/features/healthcare-facilities/components/facility-overview';
import { FacilityPromotionCard } from '@/features/healthcare-facilities/components/facility-promotion-card';
import { useHealthcareFacility } from '@/features/healthcare-facilities/hooks/use-healthcare-facility';
import {
  deleteHealthcareFacility,
  toggleHealthcareFacilityFeatured,
  toggleHealthcareFacilityStatus,
} from '@/features/healthcare-facilities/services/healthcare-facility-service';

export default function HealthcareFacilityDetailPage() {
  const params = useParams<{ facilityId: string }>();
  const router = useRouter();
  const facilityId = params.facilityId;

  const { facility, loading, error, reload } =
    useHealthcareFacility(facilityId);

  const [busy, setBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function runAction(
    action: () => Promise<unknown>,
    successMessage: string,
  ) {
    try {
      setBusy(true);
      await action();
      toast.success(successMessage);
      await reload();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to update facility.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!facility) {
      return;
    }

    try {
      setDeleting(true);
      await deleteHealthcareFacility(facility.id);
      toast.success('Facility deleted.');
      router.push('/healthcare/facilities');
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to delete facility.',
      );
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  }

  if (loading) {
    return <AdminPageSkeleton variant="detail" />;
  }

  if (error || !facility) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="font-semibold text-red-800">
            Unable to load facility
          </h1>
          <p className="mt-2 text-sm text-red-600">
            {error ?? 'Facility not found.'}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => void reload()}
              className="rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => router.push('/healthcare/facilities')}
              className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <FacilityDetailHeader
          facility={facility}
          busy={busy}
          onToggleStatus={() =>
            void runAction(
              () => toggleHealthcareFacilityStatus(facility),
              facility.isActive
                ? 'Facility deactivated.'
                : 'Facility activated.',
            )
          }
          onToggleFeatured={() =>
            void runAction(
              () => toggleHealthcareFacilityFeatured(facility),
              facility.isFeatured
                ? 'Facility removed from featured.'
                : 'Facility marked as featured.',
            )
          }
          onDelete={() => setDeleteOpen(true)}
        />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <FacilityOverview facility={facility} />
            <FacilityDepartments facility={facility} />
            <FacilityDoctors
              facilityId={facility.id}
              departments={(facility.departments ?? []).map((department) => ({
                id: department.id,
                name: department.name,
              }))}
              onChanged={() => {
                void reload();
              }}
            />
          </div>

          <div className="space-y-6">
            <FacilityPromotionCard facility={facility} />
            <FacilityLocationCard facility={facility} />
            <FacilityLiveStats facility={facility} />
          </div>
        </div>
      </div>

      <FacilityDeleteDialog
        open={deleteOpen}
        facilityName={facility.name}
        deleting={deleting}
        onCancel={() => {
          if (!deleting) {
            setDeleteOpen(false);
          }
        }}
        onConfirm={() => {
          void handleDelete();
        }}
      />
    </div>
  );
}

function FacilityLiveStats({
  facility,
}: {
  facility: {
    doctorCount: number;
    departmentCount: number;
    rating: number;
    reviewCount: number;
    departments?: unknown[];
    doctorIds?: string[];
  };
}) {
  const doctorCount = Math.max(
    Number(facility.doctorCount ?? 0),
    facility.doctorIds?.length ?? 0,
  );
  const departmentCount = Math.max(
    Number(facility.departmentCount ?? 0),
    facility.departments?.length ?? 0,
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">Facility statistics</h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Doctors" value={doctorCount} />
        <Stat label="Departments" value={departmentCount} />
        <Stat
          label="Rating"
          value={Number(facility.rating || 0).toFixed(1)}
        />
        <Stat label="Reviews" value={facility.reviewCount || 0} />
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 text-lg font-bold text-slate-800">{value}</p>
    </div>
  );
}
