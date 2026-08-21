'use client';

import {
  Edit,
  MoreHorizontal,
  Trash2,
  Users,
} from 'lucide-react';

import {
  useState,
} from 'react';

import type {
  FacilitySpeciality,
} from '../types/facility-speciality';

type Props = {
  specialities: FacilitySpeciality[];

  onEdit: (
    speciality: FacilitySpeciality,
  ) => void;

  onDelete: (
    speciality: FacilitySpeciality,
  ) => void;
};

export function FacilitySpecialityTable({
  specialities,
  onEdit,
  onDelete,
}: Props) {
  const [
    openId,
    setOpenId,
  ] = useState<
    string | null
  >(null);

  if (
    specialities.length ===
    0
  ) {
    return (
      <div className="rounded-xl border border-dashed bg-white p-12 text-center">
        <Users className="mx-auto h-10 w-10 text-slate-300" />

        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          No specialities assigned
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Add specialities to this healthcare facility.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Speciality
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Doctors
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>

              <th className="w-16 px-5 py-3" />
            </tr>
          </thead>

          <tbody className="divide-y">
            {specialities.map(
              (
                speciality,
              ) => {
                const open =
                  openId ===
                  speciality.id;

                return (
                  <tr
                    key={
                      speciality.id
                    }
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {
                            speciality.specialityName
                          }
                        </p>

                        {speciality.specialityDescription && (
                          <p className="mt-1 max-w-xl truncate text-sm text-slate-500">
                            {
                              speciality.specialityDescription
                            }
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        <Users className="h-3.5 w-3.5" />

                        {
                          speciality.doctorCount
                        }
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          speciality.isActive
                            ? 'bg-green-50 text-green-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {speciality.isActive
                          ? 'Active'
                          : 'Inactive'}
                      </span>
                    </td>

                    <td className="relative px-5 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenId(
                            open
                              ? null
                              : speciality.id,
                          )
                        }
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>

                      {open && (
                        <>
                          <button
                            type="button"
                            aria-label="Close menu"
                            onClick={() =>
                              setOpenId(
                                null,
                              )
                            }
                            className="fixed inset-0 z-40 cursor-default"
                          />

                          <div className="absolute right-5 top-12 z-50 w-44 rounded-xl border bg-white py-1 shadow-xl">
                            <button
                              type="button"
                              onClick={() => {
                                setOpenId(
                                  null,
                                );

                                onEdit(
                                  speciality,
                                );
                              }}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50"
                            >
                              <Edit className="h-4 w-4" />

                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setOpenId(
                                  null,
                                );

                                onDelete(
                                  speciality,
                                );
                              }}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />

                              Remove
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                );
              },
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}