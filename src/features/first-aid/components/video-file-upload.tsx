"use client";

import { useRef, useState } from "react";
import { Link2, Loader2, Trash2, Upload, Video } from "lucide-react";

import { uploadVideo } from "@/lib/firebase/upload-video";

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  folder?: string;
  onDeviceUpload?: () => void;
};

export function VideoFileUpload({
  value,
  onChange,
  disabled = false,
  label = "Video",
  description = "Paste a video link or upload a file from this device.",
  folder = "first-aid-videos",
  onDeviceUpload,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasVideo = value.trim().length > 0;
  const isDirectFile = isDirectVideoUrl(value);

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("video/")) {
      setError("Please select an MP4, WebM, or MOV video.");
      return;
    }

    if (file.size > 80 * 1024 * 1024) {
      setError("Video must be smaller than 80 MB.");
      return;
    }

    try {
      setError(null);
      setUploading(true);
      const url = await uploadVideo(file, folder);
      onChange(url);
      onDeviceUpload?.();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload video.",
      );
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {hasVideo && isDirectFile ? (
          <div className="relative h-28 w-44 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
            <video
              src={value}
              className="h-full w-full object-cover"
              muted
              playsInline
            />
            <button
              type="button"
              onClick={() => onChange("")}
              disabled={disabled || uploading}
              className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm hover:bg-red-50 disabled:opacity-50"
              title="Remove video"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || uploading}
            className="flex h-28 w-44 shrink-0 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 size={22} className="animate-spin" />
            ) : (
              <Video size={22} />
            )}
            <span className="px-2 text-center text-[11px] font-semibold">
              {uploading ? "Uploading" : "Upload video"}
            </span>
          </button>
        )}

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">{label}</p>
            <p className="mt-1 text-xs text-slate-500">{description}</p>
          </div>

          <div className="relative">
            <Link2
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="url"
              value={value}
              disabled={disabled || uploading}
              onChange={(event) => onChange(event.target.value)}
              placeholder="https://youtube.com/... or uploaded file URL"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || uploading}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Upload size={15} />
            )}
            {hasVideo ? "Replace from device" : "Upload from device"}
          </button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="hidden"
        onChange={(event) => void handleFileChange(event)}
      />

      {error ? (
        <p className="text-xs font-medium text-red-600">{error}</p>
      ) : null}
    </div>
  );
}

function isDirectVideoUrl(value: string) {
  const url = value.trim().toLowerCase();
  if (!url) {
    return false;
  }

  return (
    url.includes("firebasestorage.googleapis.com") ||
    /\.(mp4|webm|mov|m4v)(\?|$)/.test(url)
  );
}
