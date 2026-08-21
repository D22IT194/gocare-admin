'use client';

import { firebaseApp } from '@/lib/firebase';

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold">
          GoCare Admin
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Firebase Project
        </p>

        <p className="mt-1 font-mono text-sm">
          {firebaseApp.options.projectId}
        </p>
      </div>
    </main>
  );
}