'use client';

import {
  Plus,
  Trash2,
} from 'lucide-react';

type Props = {
  label: string;
  values: string[];
  onChange: (
    values: string[],
  ) => void;
  placeholder?: string;
};

export function StringListInput({
  label,
  values,
  onChange,
  placeholder,
}: Props) {
  function addItem() {
    onChange([
      ...values,
      '',
    ]);
  }

  function updateItem(
    index: number,
    value: string,
  ) {
    const updated =
      [...values];

    updated[index] =
      value;

    onChange(updated);
  }

  function removeItem(
    index: number,
  ) {
    onChange(
      values.filter(
        (_, itemIndex) =>
          itemIndex !==
          index,
      ),
    );
  }

  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="space-y-2">

        {values.map(
          (
            value,
            index,
          ) => (
            <div
              key={index}
              className="flex gap-2"
            >
              <input
                value={value}
                onChange={(
                  event,
                ) =>
                  updateItem(
                    index,
                    event.target
                      .value,
                  )
                }
                placeholder={
                  placeholder
                }
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="button"
                onClick={() =>
                  removeItem(
                    index,
                  )
                }
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50"
              >
                <Trash2
                  size={16}
                />
              </button>
            </div>
          ),
        )}

        <button
          type="button"
          onClick={
            addItem
          }
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          <Plus
            size={16}
          />

          Add {label}
        </button>

      </div>
    </div>
  );
}