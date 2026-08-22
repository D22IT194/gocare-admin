'use client';

import {
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react';

import { TableSkeleton } from '@/components/common/skeleton';

import type { Blog } from '../types/blog';

import { BlogStatusBadge } from './blog-status-badge';
import { PublicationStatusBadge } from '@/components/common/publication-status-badge';

type Props = {
  blogs: Blog[];

  loading: boolean;

  deletingId: string | null;

  onView: (
    blog: Blog,
  ) => void;

  onEdit: (
    blog: Blog,
  ) => void;

  onDelete: (
    blog: Blog,
  ) => void;
};

export function BlogTable({
  blogs,
  loading,
  deletingId,
  onView,
  onEdit,
  onDelete,
}: Props) {
  if (loading) {
    return <TableSkeleton />;
  }

  if (blogs.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <div className="text-sm font-medium text-slate-700">
          No blogs found
        </div>

        <p className="mt-1 text-sm text-slate-400">
          Try changing your search
          or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Blog
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Category
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Author
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Published
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>

              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {blogs.map((blog) => (
              <tr
                key={blog.id}
                className="transition hover:bg-slate-50"
              >
                {/* BLOG */}

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {blog.imageUrl ? (
                      <img
                        src={
                          blog.imageUrl
                        }
                        alt=""
                        className="h-12 w-16 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                        No image
                      </div>
                    )}

                    <div className="min-w-0 max-w-[320px]">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {blog.title}
                      </p>

                      <p className="mt-1 truncate text-xs text-slate-500">
                        {blog.description}
                      </p>
                    </div>
                  </div>
                </td>

                {/* CATEGORY */}

                <td className="px-5 py-4">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {blog.category}
                  </span>
                </td>

                {/* AUTHOR */}

                <td className="px-5 py-4">
                  <p className="text-sm font-medium text-slate-800">
                    {blog.authorName}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {blog.authorRole}
                  </p>
                </td>

                {/* DATE */}

                <td className="px-5 py-4 text-sm text-slate-600">
                  {blog.publishedAt ||
                    '—'}
                </td>

                {/* STATUS */}

                <td className="px-5 py-4">
                  <div className="flex flex-col gap-1">
                    <PublicationStatusBadge
                      publishedAt={blog.publishedAt}
                    />
                    <BlogStatusBadge
                      featured={
                        blog.isFeatured
                      }
                      sponsored={
                        blog.isSponsored
                      }
                    />
                  </div>
                </td>

                {/* ACTIONS */}

                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      title="View"
                      onClick={() =>
                        onView(blog)
                      }
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      type="button"
                      title="Edit"
                      onClick={() =>
                        onEdit(blog)
                      }
                      className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Pencil
                        size={17}
                      />
                    </button>

                    <button
                      type="button"
                      title="Delete"
                      disabled={
                        deletingId ===
                        blog.id
                      }
                      onClick={() =>
                        onDelete(blog)
                      }
                      className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2
                        size={17}
                      />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}