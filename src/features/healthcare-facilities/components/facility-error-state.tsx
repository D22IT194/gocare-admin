import {
  AlertCircle,
  RefreshCcw,
} from 'lucide-react';

type Props = {
  message: string;

  onRetry: () => void;
};

export function FacilityErrorState({
  message,
  onRetry,
}: Props) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-8">

      <div className="flex flex-col items-center justify-center text-center">

        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">

          <AlertCircle
            size={28}
          />

        </div>

        <h3 className="mt-4 text-lg font-bold text-red-900">
          Unable to load facilities
        </h3>

        <p className="mt-2 max-w-lg text-sm text-red-700">
          {message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <RefreshCcw
            size={15}
          />

          Try Again
        </button>

      </div>

    </div>
  );
}