'use client';

import {
  Pencil,
  Power,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';

import { TableSkeleton } from '@/components/common/skeleton';
import { StatusActionButton } from '@/components/common/status-action-button';

import type { DoctorSpeciality } from '../types/speciality';

import { SpecialityStatusBadge } from './speciality-status-badge';

type Props = {
  specialities: DoctorSpeciality[];
  loading: boolean;
  actionLoadingId: string | null;
  onEdit: (speciality: DoctorSpeciality) => void;
  onToggleStatus: (speciality: DoctorSpeciality) => void;
  onDelete: (speciality: DoctorSpeciality) => void;
};

export function SpecialityTable({
  specialities,
  loading,
  actionLoadingId,
  onEdit,
  onToggleStatus,
  onDelete,
}: Props) {
  if (loading && specialities.length === 0) {
    return <TableSkeleton />;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Speciality
              </th>
              <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Icon
              </th>
              <th className="px-5 py-3.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Order
              </th>
              <th className="px-5 py-3.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Doctors
              </th>
              <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Status
              </th>
              <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {specialities.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-16 text-center text-slate-500">
                  No specialities found. Add Cardiologist, Dentist, or any speciality you need.
                </td>
              </tr>
            ) : (
              specialities.map((speciality) => {
                const busy = actionLoadingId === speciality.id;

                return (
                  <tr
                    key={speciality.id}
                    className="align-top transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Stethoscope size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">
                            {speciality.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            Sort {speciality.sortOrder}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex max-w-[220px] items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {speciality.icon || '—'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center font-semibold text-slate-700">
                      {speciality.sortOrder}
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                        <Users size={14} className="text-slate-400" />
                        {speciality.doctorCount ?? 0}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <SpecialityStatusBadge active={speciality.isActive} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onEdit(speciality)}
                          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <StatusActionButton
                          kind="active"
                          isOn={speciality.isActive}
                          appearance="chip"
                          disabled={busy}
                          onClick={() => onToggleStatus(speciality)}
                        >
                          <Power size={14} />
                          {speciality.isActive ? 'Deactivate' : 'Activate'}
                        </StatusActionButton>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onDelete(speciality)}
                          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
