"use client";

import Link from "next/link";
import { ArrowLeft, Siren } from "lucide-react";

import { EmergencyForm } from "@/features/emergency/components/emergency-form";

export default function NewEmergencyPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <Link
            href="/emergency"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to emergency contacts
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Siren size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Add emergency contact
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Service details, phone numbers, and appearance image.
              </p>
            </div>
          </div>
        </div>

        <EmergencyForm />
      </div>
    </div>
  );
}
