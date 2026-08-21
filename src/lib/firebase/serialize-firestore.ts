export function serializeFirestoreData(
  value: unknown,
): unknown {
  if (
    value === null ||
    value === undefined
  ) {
    return value;
  }

  // Date
  if (value instanceof Date) {
    return value.toISOString();
  }

  // Object
  if (
    typeof value === 'object' &&
    value !== null
  ) {
    const object =
      value as Record<string, unknown>;

    // Firestore Timestamp instance
    if (
      typeof object.toDate === 'function'
    ) {
      const date =
        object.toDate();

      if (date instanceof Date) {
        return date.toISOString();
      }
    }

    // Firestore Timestamp-like object
    if (
      '_seconds' in object &&
      '_nanoseconds' in object
    ) {
      const seconds =
        Number(object._seconds);

      const nanoseconds =
        Number(
          object._nanoseconds ?? 0,
        );

      return new Date(
        seconds * 1000 +
          Math.floor(
            nanoseconds / 1_000_000,
          ),
      ).toISOString();
    }

    // Array
    if (Array.isArray(value)) {
      return value.map(
        serializeFirestoreData,
      );
    }

    // Nested object
    return Object.fromEntries(
      Object.entries(object).map(
        ([key, item]) => [
          key,
          serializeFirestoreData(item),
        ],
      ),
    );
  }

  return value;
}