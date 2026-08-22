'use client';

import Link from 'next/link';
import { AdminPageSkeleton } from '@/components/common/skeleton';

import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarDays,
  CircleDollarSign,
  Edit,
  ExternalLink,
  Heart,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Stethoscope,
  UserRound,
} from 'lucide-react';

import {
  useParams,
  useRouter,
} from 'next/navigation';

import {
  useEffect,
  useState,
} from 'react';

import {
  toast,
} from 'sonner';

import {
  getDoctor,
} from '@/features/doctors/services/doctor-service';

import type {
  Doctor,
} from '@/features/doctors/types/doctor';

export default function DoctorDetailPage() {
  const router = useRouter();

  const params =
    useParams<{
      doctorId: string;
    }>();

  const doctorId =
    params.doctorId;

  // ==========================================================
  // STATE
  // ==========================================================

  const [
    doctor,
    setDoctor,
  ] = useState<Doctor | null>(
    null,
  );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  // ==========================================================
  // LOAD DOCTOR
  // ==========================================================

  useEffect(() => {
    let mounted = true;

    async function loadDoctor() {
      if (
        !doctorId
      ) {
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const data =
          await getDoctor(
            doctorId,
          );

        if (!mounted) {
          return;
        }

        setDoctor(data);
      } catch (error) {
        console.error(
          'Load doctor error:',
          error,
        );

        if (!mounted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : 'Unable to load doctor.',
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadDoctor();

    return () => {
      mounted = false;
    };
  }, [
    doctorId,
  ]);

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return <AdminPageSkeleton variant="detail" />;
  }

  // ==========================================================
  // ERROR
  // ==========================================================

  if (
    error ||
    !doctor
  ) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Stethoscope
                size={22}
              />
            </div>

            <h2 className="mt-4 text-lg font-bold text-red-800">
              Unable to load doctor
            </h2>

            <p className="mt-2 text-sm text-red-700">
              {error ??
                'Doctor not found.'}
            </p>

            <button
              type="button"
              onClick={() =>
                router.push(
                  '/doctors',
                )
              }
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <ArrowLeft
                size={16}
              />
              Back to Doctors
            </button>

          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-6xl">

        {/* ================================================== */}
        {/* TOP BAR */}
        {/* ================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <button
            type="button"
            onClick={() =>
              router.push(
                '/doctors',
              )
            }
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            <ArrowLeft
              size={17}
            />

            Back to Doctors
          </button>

          <button
            type="button"
            onClick={() =>
              router.push(
                `/doctors/${doctor.id}/edit`,
              )
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <Edit
              size={16}
            />

            Edit Doctor
          </button>

        </div>

        {/* ================================================== */}
        {/* PROFILE HEADER */}
        {/* ================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="p-5 sm:p-7">

            <div className="flex flex-col gap-6 md:flex-row md:items-start">

              {/* ============================================ */}
              {/* IMAGE */}
              {/* ============================================ */}

              <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">

                {doctor.profileImageUrl ? (
                  <img
                    src={
                      doctor.profileImageUrl
                    }
                    alt={
                      doctor.name
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound
                    size={42}
                    className="text-slate-400"
                  />
                )}

              </div>

              {/* ============================================ */}
              {/* NAME / SPECIALITY */}
              {/* ============================================ */}

              <div className="min-w-0 flex-1">

                <div className="flex flex-wrap items-center gap-2">

                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    {doctor.name}
                  </h1>

                  {doctor.isVerified && (
                    <BadgeCheck
                      size={22}
                      className="text-blue-600"
                    />
                  )}

                </div>

                <p className="mt-1 text-base font-medium text-blue-600">
                  {doctor.specialityName ||
                    'Speciality not specified'}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  {doctor.qualification ||
                    'Qualification not specified'}
                </p>

                {/* ======================================== */}
                {/* BADGES */}
                {/* ======================================== */}

                <div className="mt-4 flex flex-wrap gap-2">

                  <StatusBadge
                    active={
                      doctor.isActive
                    }
                    label={
                      doctor.isActive
                        ? 'Active'
                        : 'Inactive'
                    }
                  />

                  {doctor.isVerified && (
                    <InfoBadge
                      icon={
                        <ShieldCheck
                          size={14}
                        />
                      }
                      label="Verified"
                    />
                  )}

                  {doctor.isFeatured && (
                    <InfoBadge
                      icon={
                        <Star
                          size={14}
                        />
                      }
                      label="Featured"
                    />
                  )}

                  {doctor.isSponsored && (
                    <InfoBadge
                      icon={
                        <Heart
                          size={14}
                        />
                      }
                      label="Sponsored"
                    />
                  )}

                </div>

              </div>

              {/* ============================================ */}
              {/* RATING */}
              {/* ============================================ */}

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-center">

                <div className="flex items-center justify-center gap-1">

                  <Star
                    size={18}
                    className="fill-amber-400 text-amber-400"
                  />

                  <span className="text-xl font-bold text-slate-900">
                    {doctor.rating.toFixed(
                      1,
                    )}
                  </span>

                </div>

                <p className="mt-1 text-xs text-slate-500">
                  {doctor.reviewCount}{' '}
                  reviews
                </p>

              </div>

            </div>

          </div>

        </section>

        {/* ================================================== */}
        {/* CONTENT GRID */}
        {/* ================================================== */}

        <div className="mt-6 grid gap-6 lg:grid-cols-3">

          {/* ================================================= */}
          {/* LEFT / MAIN */}
          {/* ================================================= */}

          <div className="space-y-6 lg:col-span-2">

            {/* ============================================== */}
            {/* ABOUT */}
            {/* ============================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <SectionTitle
                icon={
                  <UserRound
                    size={18}
                  />
                }
                title="About Doctor"
              />

              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {doctor.about ||
                  'No information provided.'}
              </p>

            </section>

            {/* ============================================== */}
            {/* PROFESSIONAL INFORMATION */}
            {/* ============================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <SectionTitle
                icon={
                  <Stethoscope
                    size={18}
                  />
                }
                title="Professional Information"
              />

              <div className="mt-5 grid gap-4 sm:grid-cols-2">

                <InfoItem
                  label="Speciality"
                  value={
                    doctor.specialityName ||
                    '—'
                  }
                />

                <InfoItem
                  label="Qualification"
                  value={
                    doctor.qualification ||
                    '—'
                  }
                />

                <InfoItem
                  label="Experience"
                  value={`${doctor.experienceYears} years`}
                />

                <InfoItem
                  label="Consultation Fee"
                  value={`₹${doctor.consultationFee.toLocaleString(
                    'en-IN',
                  )}`}
                />

              </div>

            </section>

            {/* ============================================== */}
            {/* CLINIC */}
            {/* ============================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <SectionTitle
                icon={
                  <Building2
                    size={18}
                  />
                }
                title="Clinic Information"
              />

              <div className="mt-5 space-y-4">

                <InfoItem
                  label="Clinic"
                  value={
                    doctor.clinicName ||
                    '—'
                  }
                />

                <InfoItem
                  label="Address"
                  value={
                    doctor.clinicAddress ||
                    '—'
                  }
                />

                <div className="grid gap-4 sm:grid-cols-2">

                  <InfoItem
                    label="Latitude"
                    value={String(
                      doctor.latitude,
                    )}
                  />

                  <InfoItem
                    label="Longitude"
                    value={String(
                      doctor.longitude,
                    )}
                  />

                </div>

              </div>

              <div className="mt-5 flex flex-wrap gap-3">

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${doctor.latitude},${doctor.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <MapPin
                    size={16}
                  />

                  Open in Maps

                  <ExternalLink
                    size={14}
                  />
                </a>

              </div>

            </section>

          </div>

          {/* ================================================= */}
          {/* RIGHT */}
          {/* ================================================= */}

          <div className="space-y-6">

            {/* ============================================== */}
            {/* CONTACT */}
            {/* ============================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <SectionTitle
                icon={
                  <Phone
                    size={18}
                  />
                }
                title="Contact"
              />

              <div className="mt-5">

                <InfoItem
                  label="Phone"
                  value={
                    doctor.phone ||
                    'Not provided'
                  }
                />

                {doctor.phone && (
                  <a
                    href={`tel:${doctor.phone}`}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    <Phone
                      size={16}
                    />

                    Call Doctor
                  </a>
                )}

              </div>

            </section>

            {/* ============================================== */}
            {/* PROMOTION */}
            {/* ============================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <SectionTitle
                icon={
                  <Star
                    size={18}
                  />
                }
                title="Promotion"
              />

              <div className="mt-5 space-y-3">

                <PromotionRow
                  label="Featured"
                  enabled={
                    doctor.isFeatured
                  }
                />

                <PromotionRow
                  label="Sponsored"
                  enabled={
                    doctor.isSponsored
                  }
                />

                <PromotionRow
                  label="Verified"
                  enabled={
                    doctor.isVerified
                  }
                />

                <PromotionRow
                  label="Active"
                  enabled={
                    doctor.isActive
                  }
                />

              </div>

              <p className="mt-4 text-xs leading-5 text-slate-400">
                Promotion controls can be
                managed from the doctor
                action menu or edit screen.
              </p>

            </section>

            {/* ============================================== */}
            {/* FACILITIES */}
            {/* ============================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <SectionTitle
                icon={
                  <Building2
                    size={18}
                  />
                }
                title="Healthcare facilities"
              />

              <div className="mt-4">

                {(!doctor.facilities || doctor.facilities.length === 0) &&
                doctor.facilityIds.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No healthcare facilities assigned.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {(doctor.facilities && doctor.facilities.length > 0
                      ? doctor.facilities
                      : doctor.facilityIds.map((id) => ({
                          id,
                          name: 'Healthcare facility',
                          city: '',
                          type: '',
                          typeName: '',
                        }))
                    ).map((facility) => (
                      <Link
                        key={facility.id}
                        href={`/healthcare/facilities/${facility.id}`}
                        className="flex items-start gap-3 rounded-xl border border-slate-200 px-3 py-3 transition hover:border-blue-200 hover:bg-blue-50/50"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Building2 size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-900">
                            {facility.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {[facility.typeName || facility.type, facility.city]
                              .filter(Boolean)
                              .join(' · ') || 'Assigned facility'}
                          </p>
                        </div>
                        <ExternalLink
                          size={14}
                          className="mt-1 shrink-0 text-slate-400"
                        />
                      </Link>
                    ))}
                  </div>
                )}

              </div>

            </section>

            {/* ============================================== */}
            {/* QUICK STATS */}
            {/* ============================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <SectionTitle
                icon={
                  <CircleDollarSign
                    size={18}
                  />
                }
                title="Summary"
              />

              <div className="mt-5 grid grid-cols-2 gap-3">

                <StatBox
                  label="Rating"
                  value={doctor.rating.toFixed(
                    1,
                  )}
                  icon={
                    <Star
                      size={15}
                    />
                  }
                />

                <StatBox
                  label="Reviews"
                  value={String(
                    doctor.reviewCount,
                  )}
                  icon={
                    <Heart
                      size={15}
                    />
                  }
                />

                <StatBox
                  label="Experience"
                  value={`${doctor.experienceYears}y`}
                  icon={
                    <CalendarDays
                      size={15}
                    />
                  }
                />

                <StatBox
                  label="Fee"
                  value={`₹${doctor.consultationFee}`}
                  icon={
                    <CircleDollarSign
                      size={15}
                    />
                  }
                />

              </div>

            </section>

          </div>

        </div>

      </div>

    </div>
  );
}

// ============================================================
// SECTION TITLE
// ============================================================

function SectionTitle({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2">

      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        {icon}
      </div>

      <h2 className="text-base font-bold text-slate-900">
        {title}
      </h2>

    </div>
  );
}

// ============================================================
// INFO ITEM
// ============================================================

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>

      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-medium text-slate-800">
        {value}
      </p>

    </div>
  );
}

// ============================================================
// STATUS BADGE
// ============================================================

function StatusBadge({
  active,
  label,
}: {
  active: boolean;
  label: string;
}) {
  return (
    <span
      className={
        active
          ? 'rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700'
          : 'rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600'
      }
    >
      {label}
    </span>
  );
}

// ============================================================
// INFO BADGE
// ============================================================

function InfoBadge({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
      {icon}
      {label}
    </span>
  );
}

// ============================================================
// PROMOTION ROW
// ============================================================

function PromotionRow({
  label,
  enabled,
}: {
  label: string;
  enabled: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-3">

      <span className="text-sm font-medium text-slate-700">
        {label}
      </span>

      <span
        className={
          enabled
            ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700'
            : 'rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500'
        }
      >
        {enabled
          ? 'Enabled'
          : 'Disabled'}
      </span>

    </div>
  );
}

// ============================================================
// STAT BOX
// ============================================================

function StatBox({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">

      <div className="flex items-center gap-1 text-slate-400">
        {icon}

        <span className="text-[11px] font-medium">
          {label}
        </span>
      </div>

      <p className="mt-1 text-base font-bold text-slate-900">
        {value}
      </p>

    </div>
  );
}