"use client";

import { useRef, useState } from "react";
import { Film, Link2, Loader2, PlayCircle, Trash2, Upload } from "lucide-react";

import { uploadVideo } from "@/lib/firebase/upload-video";

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
};

export function NotificationVideoUpload({
  value,
  onChange,
  disabled = false,
  label = "Notification video",
  description = "Paste a video link (MP4, YouTube, Vimeo) or upload a video file from this device.",
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasVideo = Boolean(value?.trim());

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setError("Please select a video file (MP4, WebM, etc.).");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("Video must be smaller than 50 MB.");
      return;
    }

    try {
      setError(null);
      setUploading(true);
      const url = await uploadVideo(file, "notifications");
      onChange(url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload video.",
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {hasVideo ? (
          <div className="relative flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 text-blue-600">
            <PlayCircle size={32} />
            <span className="mt-1 max-w-[80px] truncate text-center text-[10px] font-semibold text-blue-700">
              Video attached
            </span>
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
            className="flex h-28 w-28 shrink-0 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 size={22} className="animate-spin" />
            ) : (
              <Film size={22} />
            )}
            <span className="px-2 text-center text-[11px] font-semibold">
              {uploading ? "Uploading..." : "Upload video"}
            </span>
          </button>
        )}

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">{label}</p>
            <p className="mt-0.5 text-xs text-slate-500">{description}</p>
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
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://example.com/video.mp4"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || uploading}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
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
        accept="video/mp4,video/webm,video/ogg,video/quicktime"
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
