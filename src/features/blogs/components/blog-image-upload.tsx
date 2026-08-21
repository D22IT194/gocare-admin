'use client';

import {
  useRef,
  useState,
} from 'react';

import {
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';

import {
  uploadBlogImage,
} from '../services/blog-image-service';

type Props = {
  value: string;

  onChange: (
    url: string,
  ) => void;

  disabled?: boolean;
};

export function BlogImageUpload({
  value,
  onChange,
  disabled = false,
}: Props) {
  const inputRef =
    useRef<HTMLInputElement | null>(
      null,
    );

  const [uploading, setUploading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(
      null,
    );

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      setError(null);
      setUploading(true);

      const url =
        await uploadBlogImage(
          file,
        );

      onChange(url);
    } catch (error) {
      console.error(
        'Blog image upload failed:',
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : 'Unable to upload image.',
      );
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value =
          '';
      }
    }
  };

  const removeImage = () => {
    onChange('');
  };

  return (
    <div>
      {/* ====================================================== */}
      {/* PREVIEW */}
      {/* ====================================================== */}

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">

          <div className="aspect-[16/8]">
            <img
              src={value}
              alt="Blog hero"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="absolute right-3 top-3">
            <button
              type="button"
              onClick={
                removeImage
              }
              disabled={
                disabled ||
                uploading
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm hover:bg-red-50 disabled:opacity-50"
              title="Remove image"
            >
              <Trash2
                size={17}
              />
            </button>
          </div>
        </div>
      ) : (
        /* ==================================================== */
        /* EMPTY STATE */
        /* ==================================================== */

        <button
          type="button"
          onClick={() =>
            inputRef.current?.click()
          }
          disabled={
            disabled ||
            uploading
          }
          className="flex aspect-[16/8] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading ? (
            <>
              <Loader2
                size={28}
                className="animate-spin"
              />

              <span className="mt-3 text-sm font-medium">
                Uploading image...
              </span>
            </>
          ) : (
            <>
              <ImagePlus
                size={30}
              />

              <span className="mt-3 text-sm font-semibold">
                Upload Blog Image
              </span>

              <span className="mt-1 text-xs text-slate-400">
                JPG, PNG or WebP · Max
                5 MB
              </span>
            </>
          )}
        </button>
      )}

      {/* ====================================================== */}
      {/* UPLOAD BUTTON WHEN IMAGE EXISTS */}
      {/* ====================================================== */}

      {value && (
        <button
          type="button"
          onClick={() =>
            inputRef.current?.click()
          }
          disabled={
            disabled ||
            uploading
          }
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {uploading ? (
            <Loader2
              size={15}
              className="animate-spin"
            />
          ) : (
            <Upload
              size={15}
            />
          )}

          Replace Image
        </button>
      )}

      {/* ====================================================== */}
      {/* HIDDEN INPUT */}
      {/* ====================================================== */}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={
          handleFileChange
        }
        className="hidden"
      />

      {/* ====================================================== */}
      {/* ERROR */}
      {/* ====================================================== */}

      {error && (
        <p className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}