"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Phone,
  Save,
  Server,
  ShieldCheck,
  Smartphone,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/providers/auth-provider";
import {
  changeAdminPassword,
  getAdminProfileData,
  updateAdminProfile,
} from "@/features/auth/services/auth-service";
import { useAdminLogout } from "@/features/auth/hooks/use-admin-logout";
import { NotificationImageUpload } from "@/features/notifications/components/notification-image-upload";
import { firebaseApp } from "@/lib/firebase";

function SettingsContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "profile";

  const [activeTab, setActiveTab] = useState<"profile" | "security" | "system">(
    initialTab === "security"
      ? "security"
      : initialTab === "system"
        ? "system"
        : "profile",
  );

  const { logout, loggingOut } = useAdminLogout();

  // PROFILE STATE
  const [displayName, setDisplayName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [bio, setBio] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // PASSWORD STATE
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Load profile data
  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const data = await getAdminProfileData();
        if (!mounted) return;
        setDisplayName(data.displayName || user?.displayName || "");
        setPhotoURL(data.photoURL || user?.photoURL || "");
        setPhoneNumber(data.phoneNumber || "");
        setBio(data.bio || "");
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        if (mounted) setLoadingProfile(false);
      }
    }

    if (user) {
      void load();
    }

    return () => {
      mounted = false;
    };
  }, [user]);

  // Handle Profile Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error("Display name cannot be empty.");
      return;
    }

    try {
      setSavingProfile(true);
      await updateAdminProfile({
        displayName,
        photoURL,
        phoneNumber,
        bio,
      });
      toast.success("Admin profile updated successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update profile.",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Handle Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("Please enter your current password.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    try {
      setUpdatingPassword(true);
      await changeAdminPassword(currentPassword, newPassword);
      toast.success("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to change password.",
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  const initial = (displayName.charAt(0) || user?.email?.charAt(0) || "A").toUpperCase();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Settings & Admin Profile
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your administrator credentials, personal info, and security preferences.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void logout()}
            disabled={loggingOut}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 shadow-sm hover:bg-red-50 disabled:opacity-50 cursor-pointer"
          >
            <LogOut size={16} />
            {loggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>

        {/* TABS NAVIGATION */}
        <div className="flex border-b border-slate-200 gap-6 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`pb-3.5 flex items-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === "profile"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <User size={16} />
            Profile Info
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className={`pb-3.5 flex items-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === "security"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <KeyRound size={16} />
            Change Password
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("system")}
            className={`pb-3.5 flex items-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === "system"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Server size={16} />
            System & Firebase
          </button>
        </div>

        {/* TAB 1: PROFILE */}
        {activeTab === "profile" && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* AVATAR & ACCOUNT SUMMARY CARD */}
            <div className="space-y-6 lg:col-span-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-center">
                <div className="mx-auto relative h-28 w-28 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-3xl font-black">
                  {photoURL ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={photoURL}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initial
                  )}
                </div>

                <h2 className="mt-4 text-base font-bold text-slate-900">
                  {displayName || "Super Admin"}
                </h2>
                <p className="text-xs text-slate-500">{user?.email}</p>

                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100">
                  <ShieldCheck size={13} />
                  Super Administrator
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100 space-y-2 text-left text-xs text-slate-500">
                  <div className="flex items-center justify-between">
                    <span>Account Status:</span>
                    <span className="font-semibold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 size={12} /> Active
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>UID:</span>
                    <span className="font-mono text-[10px] text-slate-700 truncate max-w-[150px]">
                      {user?.uid}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* EDIT PROFILE FORM */}
            <div className="lg:col-span-8">
              <form
                onSubmit={handleSaveProfile}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6"
              >
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Administrator Details
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Your name and avatar appear in the top bar and audit records.
                  </p>
                </div>

                {loadingProfile ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 size={24} className="animate-spin text-blue-600" />
                  </div>
                ) : (
                  <>
                    {/* PHOTO UPLOAD */}
                    <NotificationImageUpload
                      value={photoURL}
                      onChange={setPhotoURL}
                      label="Admin profile photo"
                      description="Upload a personal photo or paste an image URL."
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                          Display Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <User
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <input
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder="e.g. Dr. Alex Morgan"
                            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                          Phone Number
                        </label>
                        <div className="relative">
                          <Phone
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Admin Email (Auth Account)
                      </label>
                      <div className="relative">
                        <Mail
                          size={16}
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="email"
                          disabled
                          value={user?.email || ""}
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-500 outline-none cursor-not-allowed"
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Primary authentication email configured in Firebase Auth.
                      </p>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Bio / Admin Role Notes
                      </label>
                      <textarea
                        rows={3}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Write a brief overview of your administrative responsibilities..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                      >
                        {savingProfile ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Save size={16} />
                        )}
                        {savingProfile ? "Saving..." : "Save Profile Changes"}
                      </button>
                    </div>
                  </>
                )}
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: CHANGE PASSWORD */}
        {activeTab === "security" && (
          <div className="mx-auto max-w-2xl">
            <form
              onSubmit={handleChangePassword}
              className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
            >
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Update Administrator Password
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  For your security, you must enter your current password before choosing a new one.
                </p>
              </div>

              {/* CURRENT PASSWORD */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Current Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-11 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showCurrent ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* NEW PASSWORD */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-11 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* CONFIRM NEW PASSWORD */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Confirm New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-11 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={updatingPassword}
                  className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  {updatingPassword ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Lock size={16} />
                  )}
                  {updatingPassword ? "Verifying & Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: SYSTEM & PLATFORM STATUS */}
        {activeTab === "system" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Firebase & System Configuration
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Environment and infrastructure status connected to this GoCare Admin deployment.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Firebase Project ID
                </span>
                <p className="font-mono text-xs font-semibold text-slate-800">
                  {firebaseApp.options.projectId || "Configured in .env"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Storage Bucket
                </span>
                <p className="font-mono text-xs font-semibold text-slate-800">
                  {firebaseApp.options.storageBucket || "Default Bucket"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Auth Domain
                </span>
                <p className="font-mono text-xs font-semibold text-slate-800">
                  {firebaseApp.options.authDomain || "Configured"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Deployment Mode
                </span>
                <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
                  <CheckCircle2 size={13} /> Production Ready (Next.js 16)
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Admin Platform Version
                </span>
                <p className="text-xs font-semibold text-slate-800">
                  GoCare Admin v2.4.0
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Super Admin UID
                </span>
                <p className="font-mono text-[11px] text-slate-800 truncate">
                  {user?.uid}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SettingsFallback() {
  return (
    <div className="p-8">
      <div className="mx-auto max-w-6xl animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-slate-200" />
        <div className="h-64 rounded-2xl bg-slate-200" />
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsFallback />}>
      <SettingsContent />
    </Suspense>
  );
}
