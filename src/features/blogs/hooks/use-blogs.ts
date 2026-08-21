'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  getBlogs,
  deleteBlog,
} from '../services/blogs-service';

import type { Blog } from '../types/blog';

export function useBlogs() {
  const [blogs, setBlogs] =
    useState<Blog[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [search, setSearch] =
    useState('');

  const [category, setCategory] =
    useState('');

  const [featured, setFeatured] =
    useState(false);

  const [sponsored, setSponsored] =
    useState(false);

  // ==========================================================
  // LOAD
  // ==========================================================

  const loadBlogs =
    useCallback(async () => {
      try {
        setLoading(true);
        setError(null);

        const response =
          await getBlogs({
            search,
            category,
            featured,
            sponsored,
          });

        setBlogs(
          response.data ?? [],
        );
      } catch (error) {
        console.error(
          'Failed to load blogs:',
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : 'Unable to load blogs.',
        );
      } finally {
        setLoading(false);
      }
    }, [
      search,
      category,
      featured,
      sponsored,
    ]);

  // ==========================================================
  // INITIAL / FILTER LOAD
  // ==========================================================

  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  // ==========================================================
  // DELETE
  // ==========================================================

  const removeBlog =
    useCallback(
      async (blogId: string) => {
        try {
          setDeletingId(blogId);

          await deleteBlog(
            blogId,
          );

          setBlogs(
            (current) =>
              current.filter(
                (blog) =>
                  blog.id !== blogId,
              ),
          );
        } finally {
          setDeletingId(null);
        }
      },
      [],
    );

  return {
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

    deletingId,

    refresh: loadBlogs,

    removeBlog,
  };
}