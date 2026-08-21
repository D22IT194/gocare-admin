'use client';

import { Plus, Stethoscope } from 'lucide-react';

import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import { useDialog } from '@/components/providers/dialog-provider';

import { SpecialityFilters } from '@/features/doctors/specialities/components/speciality-filters';

import { SpecialityPagination } from '@/features/doctors/specialities/components/speciality-pagination';

import { SpecialityTable } from '@/features/doctors/specialities/components/speciality-table';

import { useDoctorSpecialities } from '@/features/doctors/hooks/use-doctor-specialities';

export default function DoctorSpecialitiesPage() {
  const router = useRouter();
  const { confirm } = useDialog();

  const {
    specialities,
    loading,
    error,
    search,
    setSearch,
    active,
    setActive,
    page,
    setPage,
    total,
    totalPages,
    pageSize,
    actionLoadingId,
    toggleStatus,
    remove,
    refresh,
  } = useDoctorSpecialities();

  async function handleToggleStatus(
    speciality: (typeof specialities)[number],
  ) {
    try {
      await toggleStatus(speciality);
      toast.success(
        speciality.isActive
          ? 'Speciality deactivated.'
          : 'Speciality activated.',
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to update speciality status.',
      );
    }
  }

  async function handleDelete(
    speciality: (typeof specialities)[number],
  ) {
    const confirmed = await confirm({
      title: 'Delete speciality',
      description: `Delete "${speciality.name}"? Doctors using this speciality must be changed first.`,
      confirmLabel: 'Delete',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await remove(speciality);
      toast.success('Speciality deleted.');
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to delete speciality.',
      );
    }
  }

  const activeCount = specialities.filter((item) => item.isActive).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Stethoscope size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Doctor Specialities
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Create, edit, or remove specialities used when adding doctors.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push('/doctors/specialities/new')}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <Plus size={17} />
            Add Speciality
          </button>
        </div>

        {!loading && !error && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Total</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{total}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs font-medium text-slate-500">On this page</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {specialities.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Active</p>
              <p className="mt-1 text-xl font-bold text-emerald-700">
                {activeCount}
              </p>
            </div>
          </div>
        )}

        <SpecialityFilters
          search={search}
          active={active}
          onSearchChange={setSearch}
          onActiveChange={setActive}
          onRefresh={() => void refresh()}
          loading={loading}
        />

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <SpecialityTable
          specialities={specialities}
          loading={loading}
          actionLoadingId={actionLoadingId}
          onEdit={(speciality) =>
            router.push(`/doctors/specialities/${speciality.id}/edit`)
          }
          onToggleStatus={(speciality) => void handleToggleStatus(speciality)}
          onDelete={(speciality) => void handleDelete(speciality)}
        />

        <SpecialityPagination
          page={page}
          totalPages={totalPages}
          total={total}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
