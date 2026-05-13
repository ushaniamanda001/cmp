import { env } from '@constants/env';
import { ApiError, type ApiErrorEnvelope } from './errors';

// ---------------------------------------------------------------------------
// Auth token provider
//
// Sprint 1 ships only the seam. Sprint 2 wires it to Firebase
// (user.getIdToken()). Until then, providers can be left unset and the client
// simply does not attach an Authorization header.
// ---------------------------------------------------------------------------

type TokenProvider = (opts: { forceRefresh: boolean }) => Promise<string | null>;

let tokenProvider: TokenProvider | null = null;

export const setAuthTokenProvider = (provider: TokenProvider): void => {
  tokenProvider = provider;
};

export const clearAuthTokenProvider = (): void => {
  tokenProvider = null;
};

// ---------------------------------------------------------------------------
// Request ID
//
// RFC 4122 v4. Crypto-randomness preferred when available; falls back to
// Math.random — acceptable here because the ID is for correlation only,
// not security.
// ---------------------------------------------------------------------------

const uuidv4 = (): string => {
  const g = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (g?.randomUUID) return g.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

// ---------------------------------------------------------------------------
// request()
// ---------------------------------------------------------------------------

export type RequestOptions = {
  method:    'GET' | 'POST' | 'PATCH' | 'DELETE';
  path:      string;                                    // e.g. '/courses/abc'
  query?:    Record<string, string | number | boolean | null | undefined>;
  body?:     unknown;                                   // JSON-serialised
  multipart?: FormData;                                 // for /subjects/:id/attachments
  auth?:     boolean;                                   // default true
  signal?:   AbortSignal;
};

const buildUrl = (path: string, query?: RequestOptions['query']): string => {
  const url = new URL(env.apiBaseUrl + (path.startsWith('/') ? path : '/' + path));
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === null || v === undefined) continue;
      url.searchParams.append(k, String(v));
    }
  }
  return url.toString();
};

const parseRetryAfter = (header: string | null): number | undefined => {
  if (!header) return undefined;
  const n = Number(header);
  return Number.isFinite(n) ? n : undefined;
};

const readErrorEnvelope = async (
  res: Response,
  fallbackRequestId: string,
): Promise<{ code: string; message: string; details?: Record<string, string[]>; requestId: string }> => {
  let body: Partial<ApiErrorEnvelope> | null = null;
  try {
    body = (await res.json()) as ApiErrorEnvelope;
  } catch {
    // Non-JSON error body — synthesise a generic envelope.
  }
  if (body?.error?.code) {
    return {
      code:      body.error.code,
      message:   body.error.message ?? res.statusText,
      details:   body.error.details,
      requestId: body.requestId ?? fallbackRequestId,
    };
  }
  return {
    code:      `HTTP_${res.status}`,
    message:   res.statusText || `Request failed (HTTP ${res.status})`,
    requestId: fallbackRequestId,
  };
};

const executeOnce = async (
  opts: RequestOptions,
  forceTokenRefresh: boolean,
): Promise<Response> => {
  const url = buildUrl(opts.path, opts.query);
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  const requestId = uuidv4();
  headers['X-Request-Id'] = requestId;

  let body: BodyInit_ | undefined;
  if (opts.multipart) {
    body = opts.multipart;
    // Do NOT set Content-Type — fetch sets it with the boundary.
  } else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.body);
  }

  const requireAuth = opts.auth !== false;
  if (requireAuth && tokenProvider) {
    const token = await tokenProvider({ forceRefresh: forceTokenRefresh });
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const t0 = Date.now();
  if (__DEV__) console.log(`[api →] ${opts.method} ${opts.path}`, { reqId: requestId, auth: !!headers.Authorization });
  const res = await fetch(url, {
    method: opts.method,
    headers,
    body,
    signal: opts.signal,
  });
  if (__DEV__) console.log(`[api ←] ${opts.method} ${opts.path} ${res.status} (${Date.now() - t0}ms)`, { reqId: requestId });
  // Attach the request ID we sent so the caller can correlate on failure.
  (res as Response & { __requestId?: string }).__requestId = requestId;
  return res;
};

export const request = async <T>(opts: RequestOptions): Promise<T> => {
  let res = await executeOnce(opts, /* forceTokenRefresh */ false);

  // 401 → one retry with a forced token refresh, per SPEC §2.2.
  if (res.status === 401 && opts.auth !== false && tokenProvider) {
    res = await executeOnce(opts, /* forceTokenRefresh */ true);
  }

  // 429 → respect Retry-After once, then surface.
  if (res.status === 429) {
    const retryAfter = parseRetryAfter(res.headers.get('Retry-After'));
    if (retryAfter !== undefined && retryAfter > 0 && retryAfter <= 5) {
      await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000));
      res = await executeOnce(opts, false);
    }
  }

  const fallbackRequestId = (res as Response & { __requestId?: string }).__requestId ?? '';

  if (!res.ok) {
    const envelope = await readErrorEnvelope(res, fallbackRequestId);
    if (__DEV__) console.log(`[api ✗] ${opts.method} ${opts.path}`, { status: res.status, code: envelope.code, message: envelope.message, details: envelope.details });
    throw new ApiError({
      status:     res.status,
      code:       envelope.code,
      message:    envelope.message,
      details:    envelope.details,
      requestId:  envelope.requestId,
      retryAfter: res.status === 429 ? parseRetryAfter(res.headers.get('Retry-After')) : undefined,
    });
  }

  // 204 No Content — return undefined as T (callers should type these
  // endpoints as `void`).
  if (res.status === 204) return undefined as T;

  // Some endpoints (e.g. /me/notifications/:id/read) return JSON; some return
  // empty. Try JSON; fall back to undefined.
  const text = await res.text();
  if (text.length === 0) return undefined as T;
  return JSON.parse(text) as T;
};
