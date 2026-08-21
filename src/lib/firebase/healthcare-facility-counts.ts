import { FieldValue } from 'firebase-admin/firestore';

export async function getHealthcareFacilityLiveCounts(
  facilityRef: FirebaseFirestore.DocumentReference,
) {
  const [doctorsSnap, departmentsSnap] = await Promise.all([
    facilityRef.collection('doctors').get(),
    facilityRef.collection('departments').get(),
  ]);

  return {
    doctorCount: doctorsSnap.size,
    departmentCount: departmentsSnap.size,
    doctorIds: [
      ...new Set(
        doctorsSnap.docs
          .map((doc) => String(doc.data().doctorId ?? '').trim())
          .filter(Boolean),
      ),
    ],
    departmentIds: departmentsSnap.docs.map((doc) => doc.id),
  };
}

export async function syncHealthcareFacilityCounts(
  facilityRef: FirebaseFirestore.DocumentReference,
) {
  const counts = await getHealthcareFacilityLiveCounts(facilityRef);

  await facilityRef.update({
    ...counts,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return counts;
}

export function deriveFacilityCounts(data: FirebaseFirestore.DocumentData) {
  const doctorIds = Array.isArray(data.doctorIds) ? data.doctorIds : [];
  const departmentIds = Array.isArray(data.departmentIds)
    ? data.departmentIds
    : [];

  return {
    doctorCount: Math.max(
      Number(data.doctorCount ?? 0),
      doctorIds.length,
    ),
    departmentCount: Math.max(
      Number(data.departmentCount ?? 0),
      departmentIds.length,
    ),
  };
}
