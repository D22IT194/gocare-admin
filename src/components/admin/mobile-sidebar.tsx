'use client';

import { X } from 'lucide-react';

import { AdminSidebar } from './admin-sidebar';

type MobileSidebarProps = {
  open: boolean;
  onClose: () => void;
};

export function MobileSidebar({
  open,
  onClose,
}: MobileSidebarProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Overlay */}

      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40"
      />

      {/* Drawer */}

      <div className="relative h-full w-72 max-w-[85vw]">
        <AdminSidebar
          onNavigate={onClose}
        />

        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-4 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}