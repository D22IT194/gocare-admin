"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export type RecommendationOption = {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
};

type Props = {
  value: string;
  options: RecommendationOption[];
  excludeIds?: string[];
  loading?: boolean;
  placeholder: string;
  searchPlaceholder: string;
  onChange: (option: RecommendationOption | null) => void;
};

export function RecommendationEntitySelect({
  value,
  options,
  excludeIds = [],
  loading = false,
  placeholder,
  searchPlaceholder,
  onChange,
}: Props) {
  const [query, setQuery] = useState("");

  const selected = options.find((option) => option.id === value) ?? null;

  const visibleOptions = useMemo(() => {
    const search = query.trim().toLowerCase();
    return options.filter((option) => {
      if (excludeIds.includes(option.id) && option.id !== value) {
        return false;
      }
      if (!search) {
        return true;
      }
      return (
        option.title.toLowerCase().includes(search) ||
        (option.subtitle ?? "").toLowerCase().includes(search)
      );
    });
  }, [excludeIds, options, query, value]);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={searchPlaceholder}
          className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <select
        value={value}
        disabled={loading}
        onChange={(event) => {
          const next = options.find((option) => option.id === event.target.value);
          onChange(next ?? null);
        }}
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
      >
        <option value="">{loading ? "Loading..." : placeholder}</option>
        {visibleOptions.map((option) => (
          <option key={option.id} value={option.id}>
            {option.subtitle
              ? `${option.title} — ${option.subtitle}`
              : option.title}
          </option>
        ))}
        {value && !options.some((option) => option.id === value) ? (
          <option value={value}>{value}</option>
        ) : null}
      </select>

      {selected ? (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
          {selected.imageUrl ? (
            <img
              src={selected.imageUrl}
              alt={selected.title}
              className="h-10 w-10 rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-500">
              {selected.title.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-800">
              {selected.title}
            </p>
            {selected.subtitle ? (
              <p className="truncate text-xs text-slate-500">
                {selected.subtitle}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
