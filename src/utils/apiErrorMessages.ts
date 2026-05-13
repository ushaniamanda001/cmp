import { ApiError, isApiError } from '@services/api';

// SPEC §10 — code-to-copy mapping. One mapping table for the whole app so the
// same error code yields the same phrasing wherever it appears. Per-screen
// callers can still override by switching on `code` directly.

export const ERROR_COPY: Record<string, string> = {
  EMAIL_EXISTS:            'This email is already registered. Try signing in.',
  COURSE_TITLE_EXISTS:     'A course with this title already exists.',
  INVALID_YOUTUBE_ID:      'Paste an 11-character YouTube video ID, not a full URL.',
  FILE_TOO_LARGE:          'Files must be PDF, DOC, or DOCX under 25 MB.',
  UNSUPPORTED_MEDIA_TYPE:  'Files must be PDF, DOC, or DOCX under 25 MB.',
  COOLOFF_ACTIVE:          'You can resubmit 24 hours after your last request.',
  EMPTY_SEMESTER:          'Every semester needs at least one subject before publishing.',
  INVALID_STATE:           'This action conflicts with a recent change. Please refresh and try again.',
  ENROLLMENT_REQUIRED:     'Enroll in this course to access the materials.',
  RATE_LIMIT_EXCEEDED:     'Too many requests. Try again in a moment.',
  MISSING_TOKEN:           'Session expired. Please sign in again.',
  INVALID_TOKEN:           'Session expired. Please sign in again.',
  FORBIDDEN:               "You don't have permission to do that.",
};

// Build a single user-facing message for an ApiError. Use this when the screen
// needs a plain string (toast, banner, alert). For inline field errors, read
// `error.details` directly (see fieldErrors below).
export const apiErrorMessage = (err: unknown): string => {
  if (!isApiError(err)) {
    return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
  }
  const mapped = ERROR_COPY[err.code];
  if (mapped) return mapped;
  if (err.code === 'VALIDATION_ERROR') return err.message || 'Please fix the highlighted fields.';
  // Fall back to the server message + requestId footer for support.
  return err.requestId ? `${err.message}\n(req: ${err.requestId})` : err.message;
};

// Pull field-level errors out of a VALIDATION_ERROR envelope. Returns
// `{ field: firstMessage }` for inline rendering. Returns null for any other
// code or non-ApiError so callers can decide what to do.
export const fieldErrors = (err: unknown): Record<string, string> | null => {
  if (!isApiError(err)) return null;
  if (err.code !== 'VALIDATION_ERROR' || !err.details) return null;
  const out: Record<string, string> = {};
  for (const [field, msgs] of Object.entries(err.details)) {
    if (msgs && msgs.length > 0) out[field] = msgs[0];
  }
  return out;
};

// Convenience helper for screens that want a single line capturing the most
// useful inline message — e.g. "newPassword: must include a digit". Used in
// auth-stack screens where the form is small enough that a single combined
// line beats a separate inline area per field.
export const fieldErrorsLine = (err: unknown): string | null => {
  const map = fieldErrors(err);
  if (!map) return null;
  const entries = Object.entries(map);
  if (entries.length === 0) return null;
  return entries.map(([k, v]) => `${k}: ${v}`).join(' · ');
};

// Re-export for callers that want to narrow.
export { ApiError, isApiError };
