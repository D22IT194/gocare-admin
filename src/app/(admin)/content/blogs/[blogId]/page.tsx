"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock3,
  Edit3,
  ExternalLink,
  PlayCircle,
  ShoppingBag,
  Stethoscope,
  Tag,
  User,
} from "lucide-react";

import { getBlog } from "@/features/blogs/services/blogs-service";
import { AdminPageSkeleton } from "@/components/common/skeleton";
import type { Blog } from "@/features/blogs/types/blog";

export default function BlogDetailPage() {
  const router = useRouter();
  const params = useParams<{ blogId: string }>();
  const blogId = params.blogId;

  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadBlog() {
      try {
        setLoading(true);
        setError(null);
        setBlog(await getBlog(blogId));
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load blog.",
        );
      } finally {
        setLoading(false);
      }
    }

    if (blogId) {
      void loadBlog();
    }
  }, [blogId]);

  if (loading) {
    return <AdminPageSkeleton variant="detail" />;
  }

  if (error || !blog) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm font-medium text-red-700">
            {error ?? "Blog not found."}
          </p>
          <button
            type="button"
            onClick={() => router.push("/content/blogs")}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Blogs
          </button>
        </div>
      </div>
    );
  }

  const images =
    blog.imageUrls?.filter(Boolean) ??
    (blog.imageUrl ? [blog.imageUrl] : []);
  const videos =
    blog.videos?.filter((video) => video.url) ??
    (blog.videoUrl ? [{ id: "legacy", url: blog.videoUrl, title: "" }] : []);
  const products = (blog.affiliateProducts ?? []).filter(
    (product) => product.affiliateUrl || product.productUrl,
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/content/blogs"
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={17} />
            Back to Blogs
          </Link>
          <Link
            href={`/content/blogs/${blog.id}/edit`}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Edit3 size={16} />
            Edit
          </Link>
        </div>

        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {images[0] ? (
            <img
              src={images[0]}
              alt={blog.title}
              className="aspect-[16/7] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[16/7] items-center justify-center bg-slate-100 text-sm text-slate-400">
              No image available
            </div>
          )}

          <div className="p-5 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {blog.category}
              </span>
              {blog.isFeatured ? (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  Featured
                </span>
              ) : null}
              {blog.isSponsored ? (
                <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                  Sponsored
                </span>
              ) : null}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {blog.title}
            </h1>
            <p className="mt-4 text-base leading-7 text-slate-600">
              {blog.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-b border-slate-200 pb-6 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2">
                <User size={16} />
                {blog.authorName} · {blog.authorRole}
              </span>
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={16} />
                {formatDate(blog.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 size={16} />
                {blog.readTime}
              </span>
            </div>

            {blog.tags?.length ? (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Tag size={16} className="text-slate-400" />
                {blog.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-8 whitespace-pre-wrap text-[15px] leading-8 text-slate-700">
              {blog.content}
            </div>
          </div>
        </article>

        {images.length > 1 ? (
          <InfoSection title="Gallery">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {images.slice(1).map((url) => (
                <img
                  key={url}
                  src={url}
                  alt={blog.title}
                  className="aspect-video w-full rounded-xl object-cover"
                />
              ))}
            </div>
          </InfoSection>
        ) : null}

        {videos.length > 0 ? (
          <InfoSection title="Videos">
            <div className="space-y-3">
              {videos.map((video) => (
                <a
                  key={video.id}
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <PlayCircle size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">
                      {video.title || "Watch video"}
                    </p>
                    <p className="truncate text-xs text-blue-600">{video.url}</p>
                  </div>
                  <ExternalLink size={16} className="ml-auto text-slate-400" />
                </a>
              ))}
            </div>
          </InfoSection>
        ) : null}

        <InfoSection title="Recommended doctors" icon={<Stethoscope size={18} />}>
          {blog.doctorRecommendations?.length ? (
            <div className="space-y-3">
              {blog.doctorRecommendations.map((doctor) => (
                <Link
                  key={doctor.doctorId}
                  href={`/doctors/${doctor.doctorId}`}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 hover:bg-slate-50"
                >
                  {doctor.profileImageUrl ? (
                    <img
                      src={doctor.profileImageUrl}
                      alt={doctor.doctorName || doctor.doctorId}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Stethoscope size={18} />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-slate-900">
                      {doctor.doctorName || doctor.doctorId}
                    </p>
                    <p className="text-xs text-slate-500">
                      {doctor.specialityName || "Doctor"}
                      {doctor.reason ? ` · ${doctor.reason}` : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No doctor recommendations.</p>
          )}
        </InfoSection>

        <InfoSection
          title="Recommended facilities"
          icon={<Building2 size={18} />}
        >
          {blog.hospitalRecommendations?.length ? (
            <div className="space-y-3">
              {blog.hospitalRecommendations.map((hospital) => (
                <Link
                  key={hospital.hospitalId}
                  href={`/healthcare/facilities/${hospital.hospitalId}`}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {hospital.hospitalName || hospital.hospitalId}
                    </p>
                    <p className="text-xs text-slate-500">
                      {[hospital.typeName, hospital.city]
                        .filter(Boolean)
                        .join(" · ") || "Healthcare facility"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No facility recommendations.</p>
          )}
        </InfoSection>

        <InfoSection title="Affiliate products" icon={<ShoppingBag size={18} />}>
          {products.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-slate-200"
                >
                  <div className="flex gap-4 p-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-300">
                          <ShoppingBag size={20} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{product.name}</p>
                      {product.description ? (
                        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                          {product.description}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="border-t border-slate-100 p-3">
                    <a
                      href={product.affiliateUrl || product.productUrl || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      {product.affiliateLabel || "View product"}
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No affiliate products.</p>
          )}
        </InfoSection>
      </div>
    </div>
  );
}

function InfoSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        {icon ? <span className="text-blue-600">{icon}</span> : null}
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function formatDate(value: string) {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
