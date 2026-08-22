"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { logoutAdmin } from "../services/auth-service";
import { useDialog } from "@/components/providers/dialog-provider";

export function useAdminLogout() {
  const router = useRouter();
  const { confirm } = useDialog();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async (skipConfirm = false) => {
    if (!skipConfirm) {
      const confirmed = await confirm({
        title: "Sign out of GoCare Admin",
        description:
          "Are you sure you want to end your current Super Admin session?",
        confirmLabel: "Sign out",
        variant: "danger",
      });

      if (!confirmed) return;
    }

    try {
      setLoggingOut(true);
      await logoutAdmin();
      toast.success("You have been signed out successfully.");
      router.replace("/admin/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error(
        error instanceof Error ? error.message : "Unable to sign out.",
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return {
    logout: handleLogout,
    loggingOut,
  };
}
