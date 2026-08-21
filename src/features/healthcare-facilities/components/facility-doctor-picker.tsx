    'use client';

    import {
    Loader2,
    Search,
    UserPlus,
    X,
    } from 'lucide-react';

    import {
    useEffect,
    useMemo,
    useState,
    } from 'react';

    import { ListSkeleton } from '@/components/common/skeleton';

    import type {
    Doctor,
    } from '@/features/doctors/types/doctor';

    import {
    getDoctors,
    } from '@/features/doctors/services/doctor-service';

    import {
    assignDoctorToFacility,
    } from '../services/facility-doctor-service';

    type Department = {
    id: string;
    name: string;
    };

    type Props = {
    facilityId: string;

    open: boolean;

    departments: Department[];

    onClose: () => void;

    onSuccess: () => void;
    };

    export function FacilityDoctorPicker({
    facilityId,
    open,
    departments,
    onClose,
    onSuccess,
    }: Props) {
    const [
        doctors,
        setDoctors,
    ] = useState<Doctor[]>([]);

    const [
        loading,
        setLoading,
    ] = useState(false);

    const [
        submitting,
        setSubmitting,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState<string | null>(
        null,
    );

    const [
        search,
        setSearch,
    ] = useState('');

    const [
        selectedDoctor,
        setSelectedDoctor,
    ] = useState<Doctor | null>(
        null,
    );

    const [
        departmentId,
        setDepartmentId,
    ] = useState('');

    const [
        specialityId,
        setSpecialityId,
    ] = useState('');

    // ==========================================================
    // LOAD DOCTORS
    // ==========================================================

    useEffect(() => {
        if (!open) {
        return;
        }

        let mounted = true;

        const loadDoctors =
        async () => {
            try {
            setLoading(true);
            setError(null);

            const result =
                await getDoctors({
                page: 1,
                pageSize: 100,
                active: true,
                });

            if (!mounted) {
                return;
            }

            setDoctors(
                result.data ??
                [],
            );
            } catch (error) {
            if (!mounted) {
                return;
            }

            setError(
                error instanceof Error
                ? error.message
                : 'Unable to load doctors.',
            );
            } finally {
            if (mounted) {
                setLoading(false);
            }
            }
        };

        void loadDoctors();

        return () => {
        mounted = false;
        };
    }, [open]);

    // ==========================================================
    // RESET
    // ==========================================================

    useEffect(() => {
        if (!open) {
        setSearch('');
        setSelectedDoctor(null);
        setDepartmentId('');
        setSpecialityId('');
        setError(null);
        }
    }, [open]);

    // ==========================================================
    // FILTER
    // ==========================================================

    const filteredDoctors =
        useMemo(() => {
        const query =
            search
            .trim()
            .toLowerCase();

        if (!query) {
            return doctors;
        }

        return doctors.filter(
            (doctor) =>
            doctor.name
                .toLowerCase()
                .includes(query) ||
            doctor.specialityName
                .toLowerCase()
                .includes(query) ||
            doctor.qualification
                .toLowerCase()
                .includes(query),
        );
        }, [
        doctors,
        search,
        ]);

    // ==========================================================
    // SELECT DOCTOR
    // ==========================================================

    const handleDoctorSelect =
        (doctor: Doctor) => {
        setSelectedDoctor(
            doctor,
        );

        setSpecialityId(
            doctor.specialityId,
        );
        };

    // ==========================================================
    // SUBMIT
    // ==========================================================

    const handleSubmit =
        async () => {
        if (!selectedDoctor) {
            setError(
            'Please select a doctor.',
            );

            return;
        }

        try {
            setSubmitting(true);
            setError(null);

            await assignDoctorToFacility(
            facilityId,
            {
                doctorId:
                selectedDoctor.id,

                specialityId:
                specialityId ||
                selectedDoctor.specialityId ||
                undefined,

                departmentId:
                departmentId ||
                undefined,

                isActive: true,
            },
            );

            onSuccess();

            onClose();
        } catch (error) {
            setError(
            error instanceof Error
                ? error.message
                : 'Unable to assign doctor.',
            );
        } finally {
            setSubmitting(false);
        }
        };

    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4">

        <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* ================================================= */}
            {/* HEADER */}
            {/* ================================================= */}

            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">

            <div>
                <h2 className="text-lg font-bold text-slate-900">
                Assign Doctor
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                Select an existing doctor from the
                doctor directory.
                </p>
            </div>

            <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
                <X size={20} />
            </button>

            </div>

            {/* ================================================= */}
            {/* BODY */}
            {/* ================================================= */}

            <div className="overflow-y-auto p-6">

            {/* ERROR */}

            {error && (
                <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
                </div>
            )}

            {/* SEARCH */}

            <div className="relative">

                <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                type="text"
                value={search}
                onChange={(event) =>
                    setSearch(
                    event.target.value,
                    )
                }
                placeholder="Search doctor, speciality or qualification..."
                className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

            </div>

            {/* DOCTORS */}

            <div className="mt-4">

                {loading ? (
                <ListSkeleton rows={4} />
                ) : filteredDoctors.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">

                    <UserPlus
                    size={36}
                    className="mx-auto text-slate-400"
                    />

                    <p className="mt-3 font-semibold text-slate-800">
                    No doctors found
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                    Try another search.
                    </p>

                </div>
                ) : (
                <div className="grid gap-3 sm:grid-cols-2">

                    {filteredDoctors.map(
                    (doctor) => {
                        const selected =
                        selectedDoctor?.id ===
                        doctor.id;

                        return (
                        <button
                            key={doctor.id}
                            type="button"
                            onClick={() =>
                            handleDoctorSelect(
                                doctor,
                            )
                            }
                            className={[
                            'flex items-center gap-3 rounded-xl border p-4 text-left transition',
                            selected
                                ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50',
                            ].join(' ')}
                        >

                            {/* IMAGE */}

                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-slate-100">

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
                                <div className="flex h-full w-full items-center justify-center text-sm font-bold text-slate-500">
                                {doctor.name
                                    .charAt(
                                    0,
                                    )
                                    .toUpperCase()}
                                </div>
                            )}

                            </div>

                            {/* INFO */}

                            <div className="min-w-0 flex-1">

                            <p className="truncate text-sm font-bold text-slate-900">
                                {doctor.name}
                            </p>

                            <p className="mt-0.5 truncate text-xs text-slate-500">
                                {
                                doctor.specialityName
                                }
                            </p>

                            <p className="mt-0.5 truncate text-xs text-slate-400">
                                {
                                doctor.qualification
                                }
                            </p>

                            </div>

                            {/* SELECT */}

                            {selected && (
                            <div className="shrink-0 rounded-full bg-blue-600 px-2 py-1 text-[10px] font-bold text-white">
                                SELECTED
                            </div>
                            )}

                        </button>
                        );
                    },
                    )}

                </div>
                )}

            </div>

            {/* ================================================= */}
            {/* ASSIGNMENT SETTINGS */}
            {/* ================================================= */}

            {selectedDoctor && (
                <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">

                <div className="mb-4">

                    <p className="text-sm font-bold text-slate-900">
                    Facility Assignment
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                    Choose where this doctor works
                    within the facility.
                    </p>

                </div>

                {/* DEPARTMENT */}

                <div>

                    <label className="mb-2 block text-sm font-medium text-slate-700">
                    Department
                    </label>

                    <select
                    value={departmentId}
                    onChange={(event) =>
                        setDepartmentId(
                        event.target.value,
                        )
                    }
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >

                    <option value="">
                        Select department
                    </option>

                    {departments.map(
                        (department) => (
                        <option
                            key={
                            department.id
                            }
                            value={
                            department.id
                            }
                        >
                            {
                            department.name
                            }
                        </option>
                        ),
                    )}

                    </select>

                </div>

                </div>
            )}

            </div>

            {/* ================================================= */}
            {/* FOOTER */}
            {/* ================================================= */}

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">

            <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
                Cancel
            </button>

            <button
                type="button"
                onClick={
                handleSubmit
                }
                disabled={
                submitting ||
                !selectedDoctor
                }
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >

                {submitting && (
                <Loader2
                    size={16}
                    className="animate-spin"
                />
                )}

                Assign Doctor

            </button>

            </div>

        </div>

        </div>
    );
    }