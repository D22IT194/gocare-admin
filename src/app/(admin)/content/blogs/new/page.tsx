'use client';

import {
  FilePlus2,
} from 'lucide-react';

import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import {
  BlogForm,
} from '@/features/blogs/components/blog-form';

import {
  createBlog,
} from '@/features/blogs/services/blogs-service';

import type {
  BlogFormValues,
} from '@/features/blogs/schemas/blog-schema';

export default function CreateBlogPage() {
  const router =
    useRouter();

  const handleSubmit = async (
    values: BlogFormValues,
  ) => {
    try {
      await createBlog(
        values,
      );

      toast.success(
        'Blog created successfully.',
      );

      router.push(
        '/content/blogs',
      );
    } catch (error) {
      console.error(
        'Create blog error:',
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to create blog.',
      );
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">

        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FilePlus2
                size={20}
              />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Create Blog
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Create a new GoCare
                health article.
              </p>
            </div>
          </div>
        </div>

        <BlogForm
          mode="create"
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