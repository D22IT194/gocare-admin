"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Globe,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import {
  formatScheduledDate,
  getPublicationStatus,
  type PublicationStatus,
} from "@/lib/utils/publication-status";
import { toDateTimeLocalString } from "./publish-date-picker";

type Props = {
  publishedAt?: string | null;
  isActive?: boolean;
  isFeatured?: boolean;
  isSponsored?: boolean;
  isVerified?: boolean;

  onPublishedAtChange: (val: string) => void;
  onActiveChange: (active: boolean) => void;
  onFeaturedChange?: (featured: boolean) => void;
  onSponsoredChange?: (sponsored: boolean) => void;
  onVerifiedChange?: (verified: boolean) => void;

  title?: string;
  description?: string;
  showFeatured?: boolean;
  showSponsored?: boolean;
  showVerified?: boolean;
  disabled?: boolean;
  error?: string;
};

type PublishMode = "publish_now" | "schedule" | "draft";

export function PublishingSection({
  publishedAt,
  isActive = true,
  isFeatured,
  isSponsored,
  isVerified,
  onPublishedAtChange,
  onActiveChange,
  onFeaturedChange,
  onSponsoredChange,
  onVerifiedChange,
  title = "Publishing & Visibility",
  description = "Choose how and when this content becomes visible to GoCare users.",
  showFeatured = false,
  showSponsored = false,
  showVerified = false,
  disabled = false,
  error,
}: Props) {
  const [nowTimestamp] = useState(() => Date.now());
  const [minDateTime] = useState(() =>
    toDateTimeLocalString(new Date()),
  );

  // Compute initial mode from values purely
  const currentStatus: PublicationStatus = useMemo(
    () =>
      getPublicationStatus(
        {
          isActive,
          publishedAt,
        },
        nowTimestamp,
      ),
    [isActive, publishedAt, nowTimestamp],
  );

  const [mode, setMode] = useState<PublishMode>(() => {
    if (!isActive) return "draft";
    if (currentStatus === "scheduled") return "schedule";
    return "publish_now";
  });

  // Sync mode changes with parent values
  const handleModeChange = (newMode: PublishMode) => {
    setMode(newMode);

    if (newMode === "draft") {
      onActiveChange(false);
    } else if (newMode === "publish_now") {
      onActiveChange(true);
      onPublishedAtChange(toDateTimeLocalString(new Date(nowTimestamp)));
    } else if (newMode === "schedule") {
      onActiveChange(true);
      // If current publishedAt is in the past, default to 1 hour from now
      const current = publishedAt ? new Date(publishedAt) : new Date(nowTimestamp);
      if (current.getTime() <= nowTimestamp) {
        const future = new Date(nowTimestamp + 60 * 60 * 1000);
        onPublishedAtChange(toDateTimeLocalString(future));
      }
    }
  };

  const handleScheduleChange = (dateVal: string) => {
    onPublishedAtChange(dateVal);
    onActiveChange(true);
  };

  const isFutureDate = useMemo(() => {
    if (!publishedAt) return false;
    const time = new Date(publishedAt).getTime();
    return !isNaN(time) && time > nowTimestamp;
  }, [publishedAt, nowTimestamp]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-6">
      {/* HEADER */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Globe size={18} className="text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>

        {/* LIVE STATUS PILL */}
        <div>
          {mode === "draft" || !isActive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 border border-slate-200">
              <FileText size={12} />
              Draft (Unpublished)
            </span>
          ) : mode === "schedule" || isFutureDate ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
              <Clock size={12} />
              Scheduled (Draft until time)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
              <CheckCircle2 size={12} />
              Live / Published
            </span>
          )}
        </div>
      </div>

      {/* THREE RADIO CARDS (YOUTUBE STYLE) */}
      <div className="grid gap-3 sm:grid-cols-3">
        {/* OPTION 1: PUBLISH NOW */}
        <label
          className={`relative flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition ${mode === "publish_now"
              ? "border-blue-600 bg-blue-50/50 shadow-xs ring-1 ring-blue-500"
              : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <input
                type="radio"
                name="publish_mode"
                checked={mode === "publish_now"}
                disabled={disabled}
                onChange={() => handleModeChange("publish_now")}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-bold text-slate-900">
                Publish Now
              </span>
            </div>
            <Send size={16} className="text-blue-600" />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Make public immediately. Visible to mobile app users right away.
          </p>
        </label>

        {/* OPTION 2: SCHEDULE */}
        <label
          className={`relative flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition ${mode === "schedule"
              ? "border-amber-500 bg-amber-50/50 shadow-xs ring-1 ring-amber-500"
              : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <input
                type="radio"
                name="publish_mode"
                checked={mode === "schedule"}
                disabled={disabled}
                onChange={() => handleModeChange("schedule")}
                className="h-4 w-4 text-amber-600 focus:ring-amber-500"
              />
              <span className="text-sm font-bold text-slate-900">
                Schedule
              </span>
            </div>
            <Clock size={16} className="text-amber-600" />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Set a future release date & time. Remains in draft until scheduled time.
          </p>
        </label>

        {/* OPTION 3: SAVE AS DRAFT */}
        <label
          className={`relative flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition ${mode === "draft"
              ? "border-slate-600 bg-slate-50 shadow-xs ring-1 ring-slate-500"
              : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <input
                type="radio"
                name="publish_mode"
                checked={mode === "draft"}
                disabled={disabled}
                onChange={() => handleModeChange("draft")}
                className="h-4 w-4 text-slate-700 focus:ring-slate-500"
              />
              <span className="text-sm font-bold text-slate-900">
                Save as Draft
              </span>
            </div>
            <FileText size={16} className="text-slate-500" />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Keep unlisted / inactive. Only visible to admins in the dashboard.
          </p>
        </label>
      </div>

      {/* SCHEDULE DATE/TIME PICKER (EXPANDED WHEN SCHEDULE MODE ACTIVE) */}
      {mode === "schedule" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
              Select Future Release Date & Time <span className="text-red-500">*</span>
            </label>
            <span className="text-xs text-amber-800 font-medium flex items-center gap-1">
              <Sparkles size={13} />
              Auto-publishes when time arrives
            </span>
          </div>

          <div className="relative">
            <Calendar
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="datetime-local"
              value={toDateTimeLocalString(publishedAt)}
              min={minDateTime}
              disabled={disabled}
              onChange={(e) => handleScheduleChange(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <p className="text-slate-600">
              Scheduled for:{" "}
              <strong className="text-slate-900">
                {publishedAt ? formatScheduledDate(publishedAt) : "Not set"}
              </strong>
            </p>
            <span className="text-[11px] text-slate-400">
              Times are in local timezone
            </span>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        </div>
      )}

      {/* PROMOTION & BADGES (IF CONFIGURED) */}
      {(showFeatured || showSponsored || showVerified) && (
        <div className="border-t border-slate-100 pt-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Promotional Badges & Placement
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            {showFeatured && onFeaturedChange ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50 transition">
                <input
                  type="checkbox"
                  checked={isFeatured ?? false}
                  disabled={disabled}
                  onChange={(e) => onFeaturedChange(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span className="min-w-0">
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-800">
                    <Star size={13} className="text-amber-500" /> Featured
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    Highlight in top banners & featured sections.
                  </span>
                </span>
              </label>
            ) : null}

            {showSponsored && onSponsoredChange ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50 transition">
                <input
                  type="checkbox"
                  checked={isSponsored ?? false}
                  disabled={disabled}
                  onChange={(e) => onSponsoredChange(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-amber-600"
                />
                <span className="min-w-0">
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-800">
                    <Radio size={13} className="text-amber-600" /> Sponsored
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    Mark as sponsored partner content.
                  </span>
                </span>
              </label>
            ) : null}

            {showVerified && onVerifiedChange ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50 transition">
                <input
                  type="checkbox"
                  checked={isVerified ?? false}
                  disabled={disabled}
                  onChange={(e) => onVerifiedChange(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                <span className="min-w-0">
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-800">
                    <ShieldCheck size={13} className="text-emerald-600" /> Verified
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    Display official verified badge.
                  </span>
                </span>
              </label>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}
