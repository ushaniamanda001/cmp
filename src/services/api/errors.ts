// Standard error envelope from the CMP backend (see SPEC §1.5):
//   {
//     "error":     { "code": "...", "message": "...", "details": { field: [msg] } },
//     "requestId": "uuid-v4"
//   }

export type ApiErrorEnvelope = {
  error: {
    code:    string;
    message: string;
    details?: Record<string, string[]>;
  };
  requestId: string;
};

export type ApiErrorInfo = {
  status:     number;
  code:       string;
  message:    string;
  details?:   Record<string, string[]>;
  requestId:  string;
  retryAfter?: number; // seconds, for 429
};

export class ApiError extends Error {
  readonly status:    number;
  readonly code:      string;
  readonly details?:  Record<string, string[]>;
  readonly requestId: string;
  readonly retryAfter?: number;

  constructor(info: ApiErrorInfo) {
    super(info.message);
    this.name       = 'ApiError';
    this.status     = info.status;
    this.code       = info.code;
    this.details    = info.details;
    this.requestId  = info.requestId;
    this.retryAfter = info.retryAfter;
  }
}

export const isApiError = (e: unknown): e is ApiError =>
  e instanceof ApiError || (typeof e === 'object' && e !== null && (e as { name?: string }).name === 'ApiError');
