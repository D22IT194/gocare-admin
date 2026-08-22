import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { requireSuperAdmin } from '@/lib/api/admin-auth';
import { adminDb } from '@/lib/firebase/admin';
import { serializeFirestoreData } from '@/lib/firebase/serialize-firestore';
import { publishAutoNotification } from '@/lib/notifications/publish-auto-notification';

// ============================================================
// CONSTANTS
// ============================================================

const COLLECTION_NAME = 'blogs';

// ============================================================
// VALIDATION SCHEMA
// ============================================================

const blogSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(200, 'Title must be 200 characters or less.'),

  description: z
    .string()
    .trim()
    .min(1, 'Description is required.')
    .max(
      2000,
      'Description must be 2000 characters or less.',
    ),

  category: z
    .string()
    .trim()
    .min(1, 'Category is required.')
    .max(100, 'Category is too long.'),

  readTime: z
    .string()
    .trim()
    .min(1, 'Read time is required.')
    .max(50, 'Read time is too long.'),

  imageUrl: z
    .string()
    .trim()
    .default(''),

  videoUrl: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((value) => {
      if (!value || value.length === 0) {
        return null;
      }

      return value;
    }),

  authorName: z
    .string()
    .trim()
    .min(1, 'Author name is required.')
    .max(100, 'Author name is too long.'),

  authorRole: z
    .string()
    .trim()
    .min(1, 'Author role is required.')
    .max(100, 'Author role is too long.'),

  publishedAt: z
    .string()
    .trim()
    .min(1, 'Published date is required.'),

  content: z
    .string()
    .trim()
    .min(1, 'Article content is required.'),

  tags: z
    .array(z.string().trim().min(1))
    .default([]),

  imageUrls: z.array(z.string().trim()).optional().default([]),

  videos: z
    .array(
      z.object({
        id: z.string(),
        url: z.string().trim().optional().or(z.literal("")),
        title: z.string().optional().or(z.literal("")),
      }),
    )
    .optional()
    .default([]),

  doctorRecommendations: z.array(z.any()).optional().default([]),
  hospitalRecommendations: z.array(z.any()).optional().default([]),
  affiliateProducts: z.array(z.any()).optional().default([]),

  isFeatured: z
    .boolean()
    .default(false),

  isSponsored: z
    .boolean()
    .default(false),
});

// ============================================================
// GET BLOGS
// ============================================================

export async function GET(request: NextRequest) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request)

    // ----------------------------------------------------------
    // QUERY PARAMETERS
    // ----------------------------------------------------------

    const { searchParams } =
      new URL(request.url);

    const search =
      searchParams
        .get('search')
        ?.trim()
        .toLowerCase() ?? '';

    const category =
      searchParams
        .get('category')
        ?.trim() ?? '';

    const featured =
      searchParams.get('featured');

    const sponsored =
      searchParams.get('sponsored');

    const status =
      searchParams.get('status')?.trim().toLowerCase() ?? '';

    // ----------------------------------------------------------
    // GET BLOGS
    // ----------------------------------------------------------

    const snapshot = await adminDb
      .collection(COLLECTION_NAME)
      .get();

    let blogs = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(serializeFirestoreData(
        doc.data(),
      ) as Record<string, unknown>),
    }));

    // ----------------------------------------------------------
    // SEARCH
    // ----------------------------------------------------------

    if (search) {
      blogs = blogs.filter((blog) => {
        const title =
          String(blog.title ?? '')
            .toLowerCase();

        const description =
          String(blog.description ?? '')
            .toLowerCase();

        const authorName =
          String(blog.authorName ?? '')
            .toLowerCase();

        const authorRole =
          String(blog.authorRole ?? '')
            .toLowerCase();

        const blogCategory =
          String(blog.category ?? '')
            .toLowerCase();

        const content =
          String(blog.content ?? '')
            .toLowerCase();

        const tags = Array.isArray(
          blog.tags,
        )
          ? blog.tags
              .map((tag) =>
                String(tag).toLowerCase(),
              )
              .join(' ')
          : '';

        return (
          title.includes(search) ||
          description.includes(search) ||
          authorName.includes(search) ||
          authorRole.includes(search) ||
          blogCategory.includes(search) ||
          content.includes(search) ||
          tags.includes(search)
        );
      });
    }

    // ----------------------------------------------------------
    // CATEGORY FILTER
    // ----------------------------------------------------------

    if (category) {
      blogs = blogs.filter(
        (blog) =>
          String(blog.category ?? '')
            .toLowerCase() ===
          category.toLowerCase(),
      );
    }

    // ----------------------------------------------------------
    // FEATURED FILTER
    // ----------------------------------------------------------

    if (featured === 'true') {
      blogs = blogs.filter(
        (blog) =>
          blog.isFeatured === true,
      );
    }

    // ----------------------------------------------------------
    // SPONSORED FILTER
    // ----------------------------------------------------------

    if (sponsored === 'true') {
      blogs = blogs.filter(
        (blog) =>
          blog.isSponsored === true,
      );
    }

    // ----------------------------------------------------------
    // STATUS FILTER (PUBLISHED, SCHEDULED, DRAFT)
    // ----------------------------------------------------------

    if (status === 'published') {
      blogs = blogs.filter((blog) => {
        if (blog.isActive === false) return false;
        if (!blog.publishedAt) return true;
        return new Date(String(blog.publishedAt)).getTime() <= Date.now();
      });
    } else if (status === 'scheduled') {
      blogs = blogs.filter((blog) => {
        if (blog.isActive === false) return false;
        if (!blog.publishedAt) return false;
        return new Date(String(blog.publishedAt)).getTime() > Date.now();
      });
    } else if (status === 'draft') {
      blogs = blogs.filter((blog) => blog.isActive === false);
    }

    // ----------------------------------------------------------
    // SORT
    // ----------------------------------------------------------

    blogs.sort((a, b) => {
      const dateA = String(
        a.publishedAt ?? '',
      );

      const dateB = String(
        b.publishedAt ?? '',
      );

      return dateB.localeCompare(dateA);
    });

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,
      data: blogs,
      total: blogs.length,
    });
  } catch (error) {
    console.error(
      'Admin blogs GET error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to load blogs.',
      },
      {
        status:
          error instanceof Error &&
          error.message.includes(
            'access denied',
          )
            ? 403
            : 500,
      },
    );
  }
}

// ============================================================
// CREATE BLOG
// ============================================================

export async function POST(
  request: NextRequest,
) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request)

    // ----------------------------------------------------------
    // REQUEST BODY
    // ----------------------------------------------------------

    const body =
      await request.json();

    // ----------------------------------------------------------
    // VALIDATE
    // ----------------------------------------------------------

    const result =
      blogSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Invalid blog data.',
          errors:
            result.error.flatten()
              .fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    const blog = result.data;

    // ----------------------------------------------------------
    // CREATE FIRESTORE DOCUMENT
    // ----------------------------------------------------------

    const docRef =
      await adminDb
        .collection(COLLECTION_NAME)
        .add({
          title: blog.title,

          description:
            blog.description,

          category:
            blog.category,

          readTime:
            blog.readTime,

          imageUrl:
            blog.imageUrl ||
            (blog.imageUrls?.[0] ?? ""),

          imageUrls: blog.imageUrls ?? [],

          videoUrl:
            blog.videoUrl ?? blog.videos?.[0]?.url ?? null,

          videos: blog.videos ?? [],

          authorName:
            blog.authorName,

          authorRole:
            blog.authorRole,

          publishedAt:
            blog.publishedAt,

          content:
            blog.content,

          tags:
            blog.tags,

          doctorRecommendations:
            blog.doctorRecommendations ?? [],

          hospitalRecommendations:
            blog.hospitalRecommendations ?? [],

          affiliateProducts:
            blog.affiliateProducts ?? [],

          isFeatured:
            blog.isFeatured,

          isSponsored:
            blog.isSponsored,

          createdAt:
            new Date(),

          updatedAt:
            new Date(),
        });

    // ----------------------------------------------------------
    // AUTO NOTIFY APP USERS
    // ----------------------------------------------------------

    void publishAutoNotification({
      title: `New Health Blog: ${blog.title}`,
      message: blog.description || 'Check out the latest health article on GoCare.',
      type: 'blog',
      targetId: docRef.id,
      imageUrl: blog.imageUrl || (blog.imageUrls?.[0] ?? null),
      attachment: {
        type: 'blog',
        id: docRef.id,
        title: blog.title,
        subtitle: blog.category,
        imageUrl: blog.imageUrl || (blog.imageUrls?.[0] ?? null),
        actionText: 'Read Article',
      },
      isActive: true,
    });

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json(
      {
        success: true,

        message:
          'Blog created successfully.',

        data: {
          id: docRef.id,
          ...blog,
        },
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      'Admin blog POST error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to create blog.',
      },
      {
        status: 500,
      },
    );
  }
}