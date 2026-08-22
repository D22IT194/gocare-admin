// ============================================================
// PUBLICATION STATUS TYPES & HELPERS
// ============================================================

export type PublicationStatus = "published" | "scheduled" | "draft";

export type StatusFilterOption = "all" | "published" | "scheduled" | "draft";

export function getPublicationStatus(
  item: {
    isActive?: boolean | null;
    publishedAt?: string | Date | null;
    status?: string | null;
  },
  referenceTime?: number | Date,
): PublicationStatus {
  if (item.isActive === false || item.status === "draft") {
    return "draft";
  }

  if (item.publishedAt) {
    const pubDate = new Date(item.publishedAt);
    const now =
      typeof referenceTime === "number"
        ? referenceTime
        : referenceTime instanceof Date
          ? referenceTime.getTime()
          : Date.now();

    if (!isNaN(pubDate.getTime()) && pubDate.getTime() > now) {
      return "scheduled";
    }
  }

  return "published";
}

export function formatScheduledDate(date?: string | Date | null): string {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
