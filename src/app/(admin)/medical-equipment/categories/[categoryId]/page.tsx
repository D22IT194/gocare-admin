'use client';

import {
  ArrowLeft,
  CalendarDays,
  Edit3,
  Hash,
  Tags,
  Trash2,
} from 'lucide-react';

import Link from 'next/link';

import { useParams, useRouter } from 'next/navigation';

import { toast } from 'sonner';

import { FormSkeleton } from '@/components/common/skeleton';
import { useDialog } from '@/components/providers/dialog-provider';

import { EquipmentCategoryStatusBadge } from '@/features/medical-equipment/components/equipment-category-status-badge';

import { useEquipmentCategory } from '@/features/medical-equipment/hooks/use-equipment-category';

import { deleteEquipmentCategory } from '@/features/medical-equipment/services/equipment-category-service';

export default function EquipmentCategoryDetailPage() {
  const params = useParams<{ categoryId: string }>();
  const router = useRouter();
  const { confirm } = useDialog();
  const categoryId = params.categoryId;

  const { category, loading, error } = useEquipmentCategory(categoryId);

  async function handleDelete() {
    if (!category) {
      return;
    }

    const confirmed = await confirm({
      title: 'Delete category',
      description: `Delete "${category.name}"? Equipment using this category must be changed first.`,
      confirmLabel: 'Delete',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await deleteEquipmentCategory(category.id);
      toast.success('Category deleted.');
      router.push('/medical-equipment/categories');
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : 'Unable to delete category.',
      );
    }
  }

  if (loading) {
    return (
      <PageContainer>
        <FormSkeleton />
      </PageContainer>
    );
  }

  if (error || !category) {
    return (
      <PageContainer>
        <Link
          href="/medical-equipment/categories"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to categories
        </Link>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || 'Category not found.'}
        </div>
      </PageContainer>
    );
  }

  const imageUrl = category.imageUrl?.trim();

  return (
    <PageContainer>
      <Link
        href="/medical-equipment/categories"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to categories
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-4">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={category.name}
                className="h-14 w-14 rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-xl font-bold text-blue-600">
                {category.name.trim().charAt(0).toUpperCase() || 'C'}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900">
                  {category.name}
                </h1>
                <EquipmentCategoryStatusBadge status={category.isActive} />
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Medical equipment category
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/medical-equipment/categories/${category.id}/edit`,
                )
              }
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Edit3 size={16} />
              Edit
            </button>
            <button
              type="button"
              onClick={() => void handleDelete()}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <InfoCard icon={Tags} label="Name" value={category.name} />
        <InfoCard icon={Hash} label="Slug" value={category.slug} monospace />
        <InfoCard
          icon={CalendarDays}
          label="Sort order"
          value={String(category.sortOrder)}
        />
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Description</h2>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
          {category.description || 'No description provided.'}
        </p>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <MetadataCard label="Created" value={formatDate(category.createdAt)} />
        <MetadataCard
          label="Last updated"
          value={formatDate(category.updatedAt)}
        />
      </div>
    </PageContainer>
  );
}

function PageContainer({ children }: { children: React.ReactNode }) {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">{children}</div>
    </div>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
  monospace = false,
}: {
  icon: typeof Tags;
  label: string;
  value: string;
  monospace?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <Icon size={15} />
        {label}
      </div>
      <p
        className={`mt-3 text-sm font-semibold text-slate-800 ${
          monospace ? 'break-all font-mono' : ''
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function MetadataCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-sm text-slate-700">{value}</p>
    </div>
  );
}

function formatDate(value?: string | null) {
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}
