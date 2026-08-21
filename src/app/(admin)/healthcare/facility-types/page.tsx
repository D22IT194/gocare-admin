'use client';

import {
  Building2,
  Loader2,
  Pencil,
  Plus,
  Power,
  Trash2,
} from 'lucide-react';

import { useState } from 'react';

import { toast } from 'sonner';

import { TableSkeleton } from '@/components/common/skeleton';
import { useDialog } from '@/components/providers/dialog-provider';
import { StatusActionButton } from '@/components/common/status-action-button';

import { useFacilityTypes } from '@/features/healthcare-facilities/hooks/use-facility-types';

import type { FacilityType } from '@/features/healthcare-facilities/types/facility-type';

export default function FacilityTypesPage() {
  const { confirm } = useDialog();
  const {
    types,
    loading,
    error,
    create,
    update,
    remove,
    reload,
  } = useFacilityTypes();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [editing, setEditing] = useState<FacilityType | null>(null);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setName('');
    setDescription('');
    setSortOrder(String(types.length + 1));
    setEditing(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error('Type name is required.');
      return;
    }

    try {
      setSaving(true);

      const order = Number(sortOrder);

      if (editing) {
        await update(editing.id, {
          name: name.trim(),
          description: description.trim(),
          isActive: editing.isActive,
          sortOrder: Number.isFinite(order) ? order : editing.sortOrder,
        });
        toast.success('Facility type updated.');
      } else {
        await create({
          name: name.trim(),
          description: description.trim(),
          isActive: true,
          sortOrder: Number.isFinite(order) ? order : types.length + 1,
        });
        toast.success('Facility type created.');
      }

      resetForm();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to save facility type.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Building2 size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Facility Types
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create, edit, or remove types. Active types appear in the
              healthcare facility filter and on add/edit forms.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="font-semibold text-slate-900">
            {editing ? 'Edit type' : 'Add type'}
          </h2>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Laboratory"
              className="h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
            />

            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional description"
              className="h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
            />

            <input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              placeholder="Sort order"
              className="h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Plus size={16} />
              )}
              {editing ? 'Update Type' : 'Add Type'}
            </button>

            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="h-10 rounded-lg border px-4 text-sm font-medium text-slate-600"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={() => void reload()}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <TableSkeleton />
          ) : types.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No facility types yet. Add Hospital, Clinic, Lab, or any type
              you need.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {types.map((item) => (
                  <tr key={item.id} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{item.name}</p>
                      {item.description ? (
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.description}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{item.slug}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          item.isActive
                            ? 'bg-green-50 text-green-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(item);
                          setName(item.name);
                          setDescription(item.description);
                          setSortOrder(String(item.sortOrder ?? 0));
                        }}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil size={14} />
                      </button>
                      <StatusActionButton
                        kind="active"
                        isOn={item.isActive}
                        appearance="icon"
                        onClick={async () => {
                          try {
                            await update(item.id, {
                              isActive: !item.isActive,
                            });
                            toast.success(
                              item.isActive
                                ? 'Facility type deactivated.'
                                : 'Facility type activated.',
                            );
                          } catch (error) {
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : 'Unable to update type status.',
                            );
                          }
                        }}
                        aria-label={
                          item.isActive
                            ? `Deactivate ${item.name}`
                            : `Activate ${item.name}`
                        }
                        title={item.isActive ? 'Deactivate' : 'Activate'}
                      >
                        <Power size={14} />
                      </StatusActionButton>
                      <button
                        type="button"
                        onClick={async () => {
                          const confirmed = await confirm({
                            title: 'Delete facility type',
                            description: `Delete "${item.name}"? Facilities using this type must be changed first.`,
                            confirmLabel: 'Delete',
                            variant: 'danger',
                          });

                          if (!confirmed) {
                            return;
                          }

                          try {
                            await remove(item.id);
                            toast.success('Facility type deleted.');
                          } catch (error) {
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : 'Unable to delete type.',
                            );
                          }
                        }}
                        className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
