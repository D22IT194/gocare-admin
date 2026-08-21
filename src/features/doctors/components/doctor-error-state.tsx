import {
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

type Props = {
  message: string;

  onRetry: () => void;
};

export function DoctorErrorState({
  message,
  onRetry,
}: Props) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">

      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
        <AlertTriangle
          size={24}
        />
      </div>

      <h3 className="mt-4 text-base font-bold text-red-900">
        Unable to load doctors
      </h3>

      <p className="mx-auto mt-2 max-w-lg text-sm text-red-700">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
      >
        <RefreshCw
          size={16}
        />

        Try Again
      </button>

    </div>
  );
}