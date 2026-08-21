'use client';

import {
  Search,
  X,
} from 'lucide-react';

type Props = {
  value: string;
  onChange: (
    value: string,
  ) => void;
};

export function UserSearch({
  value,
  onChange,
}: Props) {
  return (
    <div className="relative w-full max-w-md">
      <Search
        size={18}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        placeholder="Search name, email, phone..."
        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 sm:w-80"
      />

      {value && (
        <button
          type="button"
          onClick={() =>
            onChange('')
          }
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
        >
          <X size={17} />
        </button>
      )}
    </div>
  );
}