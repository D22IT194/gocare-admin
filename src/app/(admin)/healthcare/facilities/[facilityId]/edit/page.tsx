'use client';

import {
  ArrowLeft,
  Building2,
} from 'lucide-react';

import {
  useParams,
  useRouter,
} from 'next/navigation';

import { useState } from 'react';

import { toast } from 'sonner';

import { AdminPageSkeleton } from '@/components/common/skeleton';
import { FacilityDeleteDialog } from '@/features/healthcare-facilities/components/facility-delete-dialog';
import { FacilityForm } from '@/features/healthcare-facilities/components/facility-form';
import { useHealthcareFacility } from '@/features/healthcare-facilities/hooks/use-healthcare-facility';
import { deleteHealthcareFacility } from '@/features/healthcare-facilities/services/healthcare-facility-service';
import type { HealthcareFacility } from '@/features/healthcare-facilities/types/healthcare-facility';

export default function HealthcareFacilityEditPage() {
  const router = useRouter();
  const params = useParams<{
    facilityId: string;
  }>();
  const facilityId = params.facilityId;

  const { facility, loading, error } =
    useHealthcareFacility(facilityId);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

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
    return <AdminPageSkeleton variant="form" />;
  }

  if (error || !facility) {
    return (
      <div className="p-8">
        <p className="text-sm text-red-600">
          {error ?? 'Facility not found.'}
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() =>
            router.push(`/healthcare/facilities/${facilityId}`)
          }
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={17} />
          Back to Facility
        </button>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Edit Healthcare Facility
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Update details, change the facility type, or delete this facility.
              </p>
            </div>
          </div>
        </div>

        <FacilityForm
          mode="edit"
          facility={facility}
          deleting={deleting}
          onDelete={() => setDeleteOpen(true)}
          onSuccess={(updated: HealthcareFacility) => {
            router.push(`/healthcare/facilities/${updated.id}`);
            router.refresh();
          }}
          onCancel={() =>
            router.push(`/healthcare/facilities/${facilityId}`)
          }
        />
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
