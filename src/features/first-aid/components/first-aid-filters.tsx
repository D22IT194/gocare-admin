"use client";

type Props = {
  search: string;

  categoryId: string;

  active:
    | ""
    | "true"
    | "false";

  featured: boolean;

  categories: Array<{
    id: string;
    name: string;
  }>;

  onSearchChange: (
    value: string,
  ) => void;

  onCategoryChange: (
    value: string,
  ) => void;

  onActiveChange: (
    value:
      | ""
      | "true"
      | "false",
  ) => void;

  onFeaturedChange: (
    value: boolean,
  ) => void;

  onClear: () => void;
};

export function FirstAidFilters({
  search,
  categoryId,
  active,
  featured,
  categories,
  onSearchChange,
  onCategoryChange,
  onActiveChange,
  onFeaturedChange,
  onClear,
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

      <div className="grid gap-4 md:grid-cols-4">

        {/* SEARCH */}

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Search
          </label>

          <input
            value={search}
            onChange={(event) =>
              onSearchChange(
                event.target.value,
              )
            }
            placeholder="Search first aid..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* CATEGORY */}

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Category
          </label>

          <select
            value={categoryId}
            onChange={(event) =>
              onCategoryChange(
                event.target.value,
              )
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">
              All categories
            </option>

            {categories.map(
              (category) => (
                <option
                  key={
                    category.id
                  }
                  value={
                    category.id
                  }
                >
                  {
                    category.name
                  }
                </option>
              ),
            )}
          </select>
        </div>

        {/* STATUS */}

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Status
          </label>

          <select
            value={active}
            onChange={(event) =>
              onActiveChange(
                event.target
                  .value as
                  | ""
                  | "true"
                  | "false",
              )
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">
              All
            </option>

            <option value="true">
              Active
            </option>

            <option value="false">
              Inactive
            </option>
          </select>
        </div>

        {/* FEATURED */}

        <div className="flex items-end">

          <label className="flex h-[42px] w-full cursor-pointer items-center gap-3 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={featured}
              onChange={(event) =>
                onFeaturedChange(
                  event.target
                    .checked,
                )
              }
              className="h-4 w-4 rounded border-slate-300"
            />

            Featured only
          </label>

        </div>

      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Clear filters
        </button>
      </div>

    </div>
  );
}