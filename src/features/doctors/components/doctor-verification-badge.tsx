import {
  BadgeCheck,
  ShieldCheck,
} from 'lucide-react';

type Props = {
  verified: boolean;
};

export function DoctorVerificationBadge({
  verified,
}: Props) {
  if (!verified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
        <ShieldCheck size={13} />
        Unverified
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
      <BadgeCheck size={13} />
      Verified
    </span>
  );
}