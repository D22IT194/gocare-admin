export const SUPER_ADMIN_UID =
  process.env.NEXT_PUBLIC_SUPER_ADMIN_UID ??
  process.env.SUPER_ADMIN_UID ??
  '';

export function isSuperAdmin(uid: string | null) {
  if (!uid || !SUPER_ADMIN_UID) {
    return false;
  }

  return uid === SUPER_ADMIN_UID;
}