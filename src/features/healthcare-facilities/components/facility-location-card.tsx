'use client';

import {
  ExternalLink,
  Globe2,
  MapPin,
  Navigation,
} from 'lucide-react';

import type {
  HealthcareFacility,
} from '../types/healthcare-facility';

type Props = {
  facility: HealthcareFacility;
};

export function FacilityLocationCard({
  facility,
}: Props) {
  const hasCoordinates =
    typeof facility.latitude === 'number' &&
    typeof facility.longitude === 'number';

  const googleMapsUrl = hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${facility.latitude},${facility.longitude}`
    : null;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* ====================================================== */}
      {/* HEADER */}
      {/* ====================================================== */}

      <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <MapPin size={20} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-900">
              Location
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Facility address and map location
            </p>
          </div>
        </div>
      </div>

      {/* ====================================================== */}
      {/* CONTENT */}
      {/* ====================================================== */}

      <div className="space-y-5 p-5 sm:p-6">
        {/* ADDRESS */}

        <div className="flex gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <MapPin size={17} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Address
            </p>

            <p className="mt-1 text-sm leading-6 text-slate-700">
              {facility.address || 'Address not available'}
            </p>

            {facility.city && (
              <p className="mt-1 text-sm font-medium text-slate-900">
                {facility.city}
              </p>
            )}
          </div>
        </div>

        {/* COORDINATES */}

        {hasCoordinates && (
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center gap-2">
              <Globe2
                size={16}
                className="text-slate-500"
              />

              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Coordinates
              </span>
            </div>

            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">
                  Latitude
                </p>

                <p className="mt-1 font-mono text-sm text-slate-700">
                  {facility.latitude}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  Longitude
                </p>

                <p className="mt-1 font-mono text-sm text-slate-700">
                  {facility.longitude}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* GOOGLE MAPS */}

        {googleMapsUrl && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Navigation size={16} />

              Open in Google Maps

              <ExternalLink size={14} />
            </a>
          </div>
        )}

        {/* NO LOCATION */}

        {!facility.address &&
          !hasCoordinates && (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
              <MapPin
                size={28}
                className="mx-auto text-slate-300"
              />

              <p className="mt-2 text-sm font-medium text-slate-600">
                Location information unavailable
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Add an address or coordinates to
                display the facility location.
              </p>
            </div>
          )}
      </div>
    </section>
  );
}