'use client';

import {
  FileText,
  Plus,
  AlertCircle,
} from 'lucide-react';

import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import { useDialog } from '@/components/providers/dialog-provider';

import { BlogFilters } from '@/features/blogs/components/blog-filters';

import { BlogTable } from '@/features/blogs/components/blog-table';

import { useBlogs } from '@/features/blogs/hooks/use-blogs';

import type { Blog } from '@/features/blogs/types/blog';

export default function BlogsPage() {
  const { confirm } = useDialog();
  const router =
    useRouter();

  const {
    blogs,
    loading,
    error,

    search,
    setSearch,

    category,
    setCategory,

    featured,
    setFeatured,

    sponsored,
    setSponsored,

    status,
    setStatus,

    deletingId,

    refresh,
    removeBlog,
  } = useBlogs();

  // ==========================================================
  // VIEW
  // ==========================================================

  const handleView = (
    blog: Blog,
  ) => {
    router.push(
      `/content/blogs/${blog.id}`,
    );
  };

  // ==========================================================
  // EDIT
  // ==========================================================

  const handleEdit = (
    blog: Blog,
  ) => {
    router.push(
      `/content/blogs/${blog.id}/edit`,
    );
  };

  // ==========================================================
  // DELETE
  // ==========================================================

  const handleDelete = async (
    blog: Blog,
  ) => {
    const confirmed = await confirm({
      title: 'Delete blog',
      description: `Delete "${blog.title}"? This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await removeBlog(
        blog.id,
      );

      toast.success(
        'Blog deleted successfully.',
      );
    } catch (error) {
      console.error(
        'Delete blog error:',
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to delete blog.',
      );
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <FileText
                  size={20}
                />
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Blogs
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Manage GoCare health
                  articles and content.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              router.push(
                '/content/blogs/new',
              )
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={17} />

            Create Blog
          </button>
        </div>

        {/* ================================================== */}
        {/* ERROR */}
        {/* ================================================== */}

        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle
              size={18}
            />

            <span>
              {error}
            </span>
          </div>
        )}

        {/* ================================================== */}
        {/* FILTERS */}
        {/* ================================================== */}

        <BlogFilters
          search={search}
          category={category}
          status={status}
          featured={featured}
          sponsored={sponsored}
          onSearchChange={
            setSearch
          }
          onCategoryChange={
            setCategory
          }
          onStatusChange={
            setStatus
          }
          onFeaturedChange={
            setFeatured
          }
          onSponsoredChange={
            setSponsored
          }
          onRefresh={refresh}
          loading={loading}
        />

        {/* ================================================== */}
        {/* SUMMARY */}
        {/* ================================================== */}

        <div className="my-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {blogs.length}{' '}
              {blogs.length === 1
                ? 'blog'
                : 'blogs'}
            </p>

            <p className="text-xs text-slate-400">
              Current filtered results
            </p>
          </div>
        </div>

        {/* ================================================== */}
        {/* TABLE */}
        {/* ================================================== */}

        <BlogTable
          blogs={blogs}
          loading={loading}
          deletingId={deletingId}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={
            handleDelete
          }
        />
      </div>
    </div>
  );
}