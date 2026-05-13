// Unit tests for the API client. Fetch is mocked so these tests do not
// require a live backend. The base URL is provided by jest.setup.js.

import {
  request,
  setAuthTokenProvider,
  clearAuthTokenProvider,
  ApiError,
  isApiError,
} from '../src/services/api';

type FetchMock = jest.Mock<Promise<Response>, [RequestInfo | URL, RequestInit?]>;

const mockFetch = (impl: (url: string, init: RequestInit) => Response | Promise<Response>): FetchMock => {
  const fn: FetchMock = jest.fn(async (input, init) => {
    const url = typeof input === 'string' ? input : input.toString();
    return impl(url, init ?? {});
  });
  // @ts-expect-error — Node 18+ has fetch globally; we override it here.
  global.fetch = fn;
  return fn;
};

const jsonResponse = (status: number, body: unknown, headers: Record<string, string> = {}): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

const emptyResponse = (status: number, headers: Record<string, string> = {}): Response =>
  new Response(null, { status, headers });

afterEach(() => {
  jest.restoreAllMocks();
  clearAuthTokenProvider();
});

describe('request()', () => {
  it('builds the URL from the configured base + path + query', async () => {
    const fetchMock = mockFetch(() => jsonResponse(200, { ok: true }));

    await request<{ ok: boolean }>({
      method: 'GET',
      path:   '/courses',
      query:  { limit: 20, state: 'published', skip: undefined },
      auth:   false,
    });

    const [calledUrl] = fetchMock.mock.calls[0];
    expect(String(calledUrl)).toBe('http://test.local/api/v1/courses?limit=20&state=published');
  });

  it('attaches X-Request-Id and Accept headers', async () => {
    const fetchMock = mockFetch(() => jsonResponse(200, {}));
    await request<unknown>({ method: 'GET', path: '/healthz', auth: false });

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    const headers = init.headers as Record<string, string>;
    expect(headers.Accept).toBe('application/json');
    expect(headers['X-Request-Id']).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it('JSON-serialises body and sets Content-Type', async () => {
    const fetchMock = mockFetch(() => jsonResponse(201, { id: 'abc' }));
    await request({ method: 'POST', path: '/auth/register', body: { email: 'a@b.c' }, auth: false });

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json');
    expect(init.body).toBe('{"email":"a@b.c"}');
  });

  it('does NOT set Content-Type when sending FormData (lets fetch attach the boundary)', async () => {
    const fetchMock = mockFetch(() => jsonResponse(201, { id: 'att' }));
    const fd = new FormData();
    await request({ method: 'POST', path: '/subjects/x/attachments', multipart: fd, auth: false });

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>)['Content-Type']).toBeUndefined();
    expect(init.body).toBe(fd);
  });

  it('attaches Bearer token from the auth provider', async () => {
    const fetchMock = mockFetch(() => jsonResponse(200, {}));
    setAuthTokenProvider(async () => 'test-id-token');

    await request({ method: 'GET', path: '/me' });

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-id-token');
  });

  it('omits Authorization when the provider returns null', async () => {
    const fetchMock = mockFetch(() => jsonResponse(200, {}));
    setAuthTokenProvider(async () => null);

    await request({ method: 'GET', path: '/me' });

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it('retries ONCE with a forced token refresh on 401', async () => {
    let calls = 0;
    const fetchMock = mockFetch(() => {
      calls += 1;
      if (calls === 1) {
        return jsonResponse(
          401,
          { error: { code: 'INVALID_TOKEN', message: 'expired' }, requestId: 'r1' },
        );
      }
      return jsonResponse(200, { uid: 'u1' });
    });

    const provider = jest.fn(async () => 'fresh-token');
    setAuthTokenProvider(provider);

    const result = await request<{ uid: string }>({ method: 'GET', path: '/me' });

    expect(result).toEqual({ uid: 'u1' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    // First call: forceRefresh=false; second: forceRefresh=true
    expect(provider).toHaveBeenNthCalledWith(1, { forceRefresh: false });
    expect(provider).toHaveBeenNthCalledWith(2, { forceRefresh: true });
  });

  it('does NOT retry on 401 when auth is disabled', async () => {
    const fetchMock = mockFetch(() =>
      jsonResponse(401, { error: { code: 'INVALID_TOKEN', message: 'no' }, requestId: 'r' }),
    );

    await expect(
      request({ method: 'GET', path: '/healthz', auth: false }),
    ).rejects.toBeInstanceOf(ApiError);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('parses the standard error envelope into ApiError', async () => {
    mockFetch(() =>
      jsonResponse(409, {
        error:     { code: 'EMAIL_EXISTS', message: 'taken' },
        requestId: 'req-xyz',
      }),
    );

    try {
      await request({ method: 'POST', path: '/auth/register', body: {}, auth: false });
      fail('should have thrown');
    } catch (e) {
      expect(isApiError(e)).toBe(true);
      const err = e as ApiError;
      expect(err.status).toBe(409);
      expect(err.code).toBe('EMAIL_EXISTS');
      expect(err.message).toBe('taken');
      expect(err.requestId).toBe('req-xyz');
    }
  });

  it('synthesises an envelope when the error body is not JSON', async () => {
    mockFetch(() => new Response('<html>500</html>', { status: 500 }));

    try {
      await request({ method: 'GET', path: '/courses', auth: false });
      fail('should have thrown');
    } catch (e) {
      const err = e as ApiError;
      expect(err.status).toBe(500);
      expect(err.code).toBe('HTTP_500');
    }
  });

  it('returns undefined for 204 No Content', async () => {
    mockFetch(() => emptyResponse(204));
    const result = await request<void>({ method: 'POST', path: '/auth/logout' });
    expect(result).toBeUndefined();
  });

  it('captures retryAfter on 429 errors after backoff fails', async () => {
    mockFetch(() =>
      jsonResponse(
        429,
        { error: { code: 'RATE_LIMIT_EXCEEDED', message: 'slow down' }, requestId: 'r' },
        { 'Retry-After': '10' },
      ),
    );

    try {
      await request({ method: 'GET', path: '/courses', auth: false });
      fail('should have thrown');
    } catch (e) {
      const err = e as ApiError;
      expect(err.status).toBe(429);
      expect(err.retryAfter).toBe(10);
    }
  });
});
