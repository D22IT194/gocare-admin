'use client';

import {
  useRef,
  useState,
} from 'react';

import {
  ImagePlus,
  Loader2,
  Trash2,
} from 'lucide-react';

type Props = {
  value?: string;
  onChange: (
    value: string,
  ) => void;
};

export function MedicineImageUpload({
  value,
  onChange,
}: Props) {
  const inputRef =
    useRef<HTMLInputElement>(
      null,
    );

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null,
    );

  async function handleFile(
    file: File,
  ) {
    setError(null);

    if (
      !file.type.startsWith(
        'image/',
      )
    ) {
      setError(
        'Please select an image file.',
      );

      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setError(
        'Image must be smaller than 5 MB.',
      );

      return;
    }

    /*
     * For now this component
     * prepares the file.
     *
     * Connect Firebase Storage
     * upload here.
     */

    setLoading(true);

    try {
      /*
       * TODO:
       * Firebase Storage upload
       */

      const previewUrl =
        URL.createObjectURL(
          file,
        );

      onChange(
        previewUrl,
      );
    } catch (error) {
      console.error(error);

      setError(
        'Unable to upload image.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">

        {value ? (
          <div className="relative">
            <img
              src={value}
              alt="Medicine"
              className="h-32 w-32 rounded-xl border border-slate-200 object-cover"
            />

            <button
              type="button"
              onClick={() =>
                onChange('')
              }
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white shadow-sm hover:bg-red-700"
            >
              <Trash2
                size={14}
              />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() =>
              inputRef.current?.click()
            }
            disabled={loading}
            className="flex h-32 w-32 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:border-blue-400 hover:bg-blue-50"
          >
            {loading ? (
              <Loader2
                size={24}
                className="animate-spin"
              />
            ) : (
              <ImagePlus
                size={24}
              />
            )}

            <span className="text-xs font-medium">
              Add Image
            </span>
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file =
              event.target.files?.[0];

            if (file) {
              handleFile(file);
            }
          }}
        />

        <div className="text-xs text-slate-500">
          <p className="font-medium text-slate-700">
            Medicine image
          </p>

          <p className="mt-1">
            JPG, PNG or WebP
          </p>

          <p>
            Maximum size: 5 MB
          </p>
        </div>

      </div>

      {error && (
        <p className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}