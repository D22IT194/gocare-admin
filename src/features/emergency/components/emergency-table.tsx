"use client";

import Link from "next/link";

import {
  Edit,
  Eye,
  Loader2,
  Phone,
  Power,
  Trash2,
} from "lucide-react";

import { TableSkeleton } from "@/components/common/skeleton";

import type {
  EmergencyContact,
} from "../types/emergency";

import { StatusActionButton } from "@/components/common/status-action-button";
import { PublicationStatusBadge } from "@/components/common/publication-status-badge";

type Props = {
  contacts: EmergencyContact[];

  loading: boolean;

  actionLoadingId:
    | string
    | null;

  onToggleStatus: (
    contact: EmergencyContact,
  ) => void;

  onDelete?: (
    contact: EmergencyContact,
  ) => void;
};

export function EmergencyTable({
  contacts,
  loading,
  actionLoadingId,
  onToggleStatus,
  onDelete,
}: Props) {
  if (loading) {
    return <TableSkeleton />;
  }

  if (!contacts.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl">
          🚨
        </div>

        <h3 className="mt-4 font-semibold text-slate-900">
          No emergency contacts found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Add an emergency contact to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px]">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-4">
                Contact
              </th>

              <th className="px-5 py-4">
                Category
              </th>

              <th className="px-5 py-4">
                Phone
              </th>

              <th className="px-5 py-4">
                Availability
              </th>

              <th className="px-5 py-4">
                Priority
              </th>

              <th className="px-5 py-4">
                Status
              </th>

              <th className="px-5 py-4">
                Featured
              </th>

              <th className="px-5 py-4 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {contacts.map(
              (contact) => {
                const actionLoading =
                  actionLoadingId ===
                  contact.id;

                return (
                  <tr
                    key={
                      contact.id
                    }
                    className="hover:bg-slate-50"
                  >
                    {/* CONTACT */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-red-50 text-xl">
                          {contact.imageUrl ? (
                            <img
                              src={
                                contact.imageUrl
                              }
                              alt={
                                contact.name
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            contact.icon ||
                            "🚨"
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">
                            {
                              contact.name
                            }
                          </p>

                          {contact.description ? (
                            <p className="max-w-xs truncate text-xs text-slate-400">
                              {
                                contact.description
                              }
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>

                    {/* CATEGORY */}

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {
                        contact.categoryName
                      }
                    </td>

                    {/* PHONE */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                        <Phone
                          size={15}
                          className="text-emerald-600"
                        />

                        {
                          contact.phoneNumber
                        }
                      </div>
                    </td>

                    {/* AVAILABILITY */}

                    <td className="px-5 py-4">
                      {contact.available24x7 ? (
                        <span className="text-xs font-semibold text-emerald-600">
                          24×7
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Limited
                        </span>
                      )}
                    </td>

                    {/* PRIORITY */}

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {
                        contact.priority
                      }
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4">
                      <PublicationStatusBadge
                        isActive={contact.isActive}
                        publishedAt={(contact as unknown as Record<string, unknown>)?.publishedAt as string}
                      />
                    </td>

                    {/* FEATURED */}

                    <td className="px-5 py-4">
                      {contact.isFeatured ? (
                        <span className="text-xs font-semibold text-amber-600">
                          Featured
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">
                          —
                        </span>
                      )}
                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Link
                          href={`/emergency/${contact.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye size={14} />
                          View
                        </Link>
                        <Link
                          href={`/emergency/${contact.id}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Edit size={14} />
                          Edit
                        </Link>
                        <StatusActionButton
                          kind="active"
                          isOn={contact.isActive}
                          appearance="chip"
                          disabled={actionLoading}
                          onClick={() => onToggleStatus(contact)}
                        >
                          {actionLoading ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Power size={14} />
                          )}
                          {contact.isActive ? "Deactivate" : "Activate"}
                        </StatusActionButton>
                        <button
                          type="button"
                          disabled={actionLoading || !onDelete}
                          onClick={() => onDelete?.(contact)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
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