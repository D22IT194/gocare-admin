import { firebaseAuth } from '@/lib/firebase/auth';

// ============================================================
// TYPES
// ============================================================

type AdminFetchOptions = RequestInit;

type ErrorResponseBody = {
  success?: boolean;
  message?: string;
  error?: string;
};

// ============================================================
// ADMIN FETCH
// ============================================================

export async function adminFetch<T>(
  url: string,
  options: AdminFetchOptions = {},
): Promise<T> {
  // ==========================================================
  // CURRENT FIREBASE USER
  // ==========================================================

  const user =
    firebaseAuth.currentUser;

  if (!user) {
    throw new Error(
      'You are not authenticated.',
    );
  }

  // ==========================================================
  // FIREBASE ID TOKEN
  // ==========================================================

  let idToken: string;

  try {
    idToken =
      await user.getIdToken();
  } catch (error) {
    console.error(
      'Unable to get Firebase ID token:',
      error,
    );

    throw new Error(
      'Unable to obtain Firebase ID token.',
    );
  }

  if (!idToken) {
    throw new Error(
      'Unable to obtain Firebase ID token.',
    );
  }

  // ==========================================================
  // HEADERS
  // ==========================================================

  const headers =
    new Headers(
      options.headers ?? undefined,
    );

  headers.set(
    'Authorization',
    `Bearer ${idToken}`,
  );

  if (
    options.body &&
    !headers.has(
      'Content-Type',
    )
  ) {
    headers.set(
      'Content-Type',
      'application/json',
    );
  }

  // ==========================================================
  // REQUEST
  // ==========================================================

  let response: Response;

  try {
    const result =
      await fetch(
        url,
        {
          ...options,
          headers,
        },
      );

    // --------------------------------------------------------
    // IMPORTANT
    // --------------------------------------------------------
    // Native fetch should always return a Response.
    // Protect against an unexpected undefined/null result.
    // --------------------------------------------------------

    if (!result) {
      throw new Error(
        'No response was received from the server.',
      );
    }

    response = result;
  } catch (error) {
    console.error(
      'adminFetch request failed:',
      error,
    );

    if (
      error instanceof Error
    ) {
      throw new Error(
        error.message ||
          'Network request failed.',
      );
    }

    throw new Error(
      'Network request failed.',
    );
  }

  // ==========================================================
  // READ RESPONSE
  // ==========================================================

  let responseText = '';

  try {
    responseText =
      await response.text();
  } catch (error) {
    console.error(
      'Unable to read API response:',
      error,
    );

    throw new Error(
      'Unable to read server response.',
    );
  }

  // ==========================================================
  // PARSE JSON
  // ==========================================================

  let body: unknown = null;

  if (
    responseText.trim()
  ) {
    try {
      body =
        JSON.parse(
          responseText,
        );
    } catch {
      body =
        responseText;
    }
  }

  // ==========================================================
  // ERROR RESPONSE
  // ==========================================================

  if (!response.ok) {
    const errorBody =
      body as
        | ErrorResponseBody
        | null;

    const message =
      errorBody?.message ??
      errorBody?.error ??
      (typeof body === 'string'
        ? body
        : null);

    throw new Error(
      message ??
        `Request failed with status ${response.status}.`,
    );
  }

  // ==========================================================
  // EMPTY RESPONSE
  // ==========================================================

  if (
    !responseText.trim()
  ) {
    return null as T;
  }

  // ==========================================================
  // SUCCESS
  // ==========================================================

  return body as T;
}