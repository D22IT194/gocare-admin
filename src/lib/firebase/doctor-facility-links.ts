import { FieldValue } from 'firebase-admin/firestore';

import { adminDb } from '@/lib/firebase/admin';

import { syncHealthcareFacilityCounts } from '@/lib/firebase/healthcare-facility-counts';

const FACILITIES_COLLECTION = 'healthcare_facilities';

function uniqueIds(values: unknown): string[] {
  return [
    ...new Set(
      (Array.isArray(values) ? values : [])
        .map((item) => String(item).trim())
        .filter(Boolean),
    ),
  ];
}

export async function syncDoctorFacilityAssignments(
  doctorId: string,
  nextFacilityIds: string[],
  previousFacilityIds?: unknown,
) {
  const doctorRef = adminDb.collection('doctors').doc(doctorId);
  const doctorSnapshot = await doctorRef.get();

  if (!doctorSnapshot.exists) {
    return;
  }

  const doctor = doctorSnapshot.data() ?? {};
  const previousIds = uniqueIds(
    previousFacilityIds ?? doctor.facilityIds,
  );
  const requestedIds = uniqueIds(nextFacilityIds);

  const validIds: string[] = [];

  for (const facilityId of requestedIds) {
    const facilityRef = adminDb
      .collection(FACILITIES_COLLECTION)
      .doc(facilityId);
    const facility = await facilityRef.get();

    if (facility.exists) {
      validIds.push(facilityId);
    }
  }

  const toAdd = validIds.filter((id) => !previousIds.includes(id));
  const toRemove = previousIds.filter((id) => !validIds.includes(id));
  const now = new Date();

  for (const facilityId of toAdd) {
    const facilityRef = adminDb
      .collection(FACILITIES_COLLECTION)
      .doc(facilityId);

    const existing = await facilityRef
      .collection('doctors')
      .where('doctorId', '==', doctorId)
      .limit(1)
      .get();

    if (existing.empty) {
      await facilityRef.collection('doctors').add({
        doctorId,
        doctorName: doctor.name ?? '',
        doctorImageUrl: doctor.profileImageUrl ?? '',
        specialityId: doctor.specialityId ?? '',
        specialityName: doctor.specialityName ?? '',
        qualification: doctor.qualification ?? '',
        experienceYears: Number(doctor.experienceYears ?? 0),
        departmentId: null,
        departmentName: null,
        displayOrder: 0,
        isActive: true,
        isFeatured: doctor.isFeatured === true,
        isSponsored: doctor.isSponsored === true,
        promotionLabel: null,
        promotionStartDate: null,
        promotionEndDate: null,
        createdAt: now,
        updatedAt: now,
      });
    }

    await facilityRef.update({
      doctorIds: FieldValue.arrayUnion(doctorId),
      updatedAt: FieldValue.serverTimestamp(),
    });

    await syncHealthcareFacilityCounts(facilityRef);
  }

  for (const facilityId of toRemove) {
    const facilityRef = adminDb
      .collection(FACILITIES_COLLECTION)
      .doc(facilityId);
    const facility = await facilityRef.get();

    if (!facility.exists) {
      continue;
    }

    const assignments = await facilityRef
      .collection('doctors')
      .where('doctorId', '==', doctorId)
      .get();

    for (const assignment of assignments.docs) {
      const departmentId = String(assignment.data().departmentId ?? '').trim();

      await assignment.ref.delete();

      if (departmentId) {
        try {
          await facilityRef
            .collection('departments')
            .doc(departmentId)
            .update({
              doctorIds: FieldValue.arrayRemove(doctorId),
              doctorCount: FieldValue.increment(-1),
              updatedAt: FieldValue.serverTimestamp(),
            });
        } catch (error) {
          console.error('Unable to sync department after doctor unlink:', error);
        }
      }
    }

    await facilityRef.update({
      doctorIds: FieldValue.arrayRemove(doctorId),
      updatedAt: FieldValue.serverTimestamp(),
    });

    await syncHealthcareFacilityCounts(facilityRef);
  }

  await doctorRef.update({
    facilityIds: validIds,
    updatedAt: FieldValue.serverTimestamp(),
  });
}
