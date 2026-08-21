import {
  MedicineForm,
} from "@/features/medicines/components/medicine-form";

export default function NewMedicinePage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-5xl">

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Add medicine
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Add educational and informational
            details about a medicine.
          </p>
        </div>

        <MedicineForm />

      </div>

    </div>
  );
}