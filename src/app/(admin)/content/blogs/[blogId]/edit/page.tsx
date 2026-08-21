'use client';

import {
  useEffect,
  useState,
} from 'react';

import {
  FileEdit,
} from 'lucide-react';

import {
  useParams,
  useRouter,
} from 'next/navigation';

import { toast } from 'sonner';

import { AdminPageSkeleton } from '@/components/common/skeleton';

import {
  BlogForm,
} from '@/features/blogs/components/blog-form';

import {
  getBlog,
  updateBlog,
} from '@/features/blogs/services/blogs-service';

import type {
  Blog,
} from '@/features/blogs/types/blog';

import type {
  BlogFormValues,
} from '@/features/blogs/schemas/blog-schema';

export default function EditBlogPage() {
  const router =
    useRouter();

  const params =
    useParams<{
      blogId: string;
    }>();

  const blogId =
    params.blogId;

  const [blog, setBlog] =
    useState<Blog | null>(
      null,
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(
      null,
    );

  useEffect(() => {
    async function loadBlog() {
      try {
        setLoading(true);
        setError(null);

        const data =
          await getBlog(
            blogId,
          );

        setBlog(data);
      } catch (error) {
        console.error(
          'Load blog error:',
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : 'Unable to load blog.',
        );
      } finally {
        setLoading(false);
      }
    }

    if (blogId) {
      loadBlog();
    }
  }, [blogId]);

  const handleSubmit = async (
    values: BlogFormValues,
  ) => {
    try {
      await updateBlog(
        blogId,
        values,
      );

      toast.success(
        'Blog updated successfully.',
      );

      router.push(
        `/content/blogs/${blogId}`,
      );
    } catch (error) {
      console.error(
        'Update blog error:',
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to update blog.',
      );
    }
  };

  if (loading) {
    return <AdminPageSkeleton variant="form" />;
  }

  if (error || !blog) {
    return (
      <div className="p-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm font-medium text-red-700">
            {error ??
              'Blog not found.'}
          </p>

          <button
            type="button"
            onClick={() =>
              router.push(
                '/content/blogs',
              )
            }
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Back to Blogs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">

        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileEdit
                size={20}
              />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Edit Blog
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Update the article
                information.
              </p>
            </div>
          </div>
        </div>

        <BlogForm
          mode="edit"
          initialData={blog}
          onSubmit={
            handleSubmit
          }
          onCancel={() =>
            router.push(
              '/content/blogs',
            )
          }
        />
      </div>
    </div>
  );
}