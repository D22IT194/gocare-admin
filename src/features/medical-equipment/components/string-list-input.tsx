'use client';

import {
  Plus,
  Trash2,
} from 'lucide-react';

type StringListInputProps = {
  label: string;
  values?: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  description?: string;
};

export function StringListInput({
  label,
  values = [],
  onChange,
  placeholder = 'Enter item...',
  description,
}: StringListInputProps) {
  // ============================================================
  // ADD ITEM
  // ============================================================

  const handleAdd = () => {
    const nextValues = [
      ...(Array.isArray(values)
        ? values
        : []),
      '',
    ];

    onChange(nextValues);
  };

  // ============================================================
  // UPDATE ITEM
  // ============================================================

  const handleChange = (
    index: number,
    value: string,
  ) => {
    const nextValues = [
      ...(Array.isArray(values)
        ? values
        : []),
    ];

    nextValues[index] = value;

    onChange(nextValues);
  };

  // ============================================================
  // REMOVE ITEM
  // ============================================================

  const handleRemove = (
    index: number,
  ) => {
    const nextValues = (
      Array.isArray(values)
        ? values
        : []
    ).filter(
      (_, itemIndex) =>
        itemIndex !== index,
    );

    onChange(nextValues);
  };

  return (
    <div className="space-y-3">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div>
        <div className="flex items-center justify-between gap-3">

          <div className="min-w-0">
            <label className="text-sm font-semibold text-slate-900">
              {label}
            </label>

            {description && (
              <p className="mt-1 text-xs text-slate-500">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <Plus
              size={14}
            />

            Add
          </button>

        </div>
      </div>

      {/* ======================================================
          LIST
      ====================================================== */}

      <div className="space-y-2">

        {values.length === 0 ? (

          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-400">
            No items added yet.
          </div>

        ) : (

          values.map(
            (value, index) => (
              <div
                key={index}
                className="flex items-center gap-2"
              >

                {/* INPUT */}

                <input
                  type="text"
                  value={value}
                  onChange={(event) =>
                    handleChange(
                      index,
                      event.target.value,
                    )
                  }
                  placeholder={
                    placeholder
                  }
                  autoFocus={
                    index ===
                    values.length - 1
                  }
                  className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {/* REMOVE */}

                <button
                  type="button"
                  onClick={() =>
                    handleRemove(
                      index,
                    )
                  }
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-white text-red-500 transition hover:bg-red-50"
                  aria-label={`Remove ${label} ${index + 1}`}
                >
                  <Trash2
                    size={16}
                  />
                </button>

              </div>
            ),
          )

        )}

      </div>

    </div>
  );
}