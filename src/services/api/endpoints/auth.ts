import { request } from '../client';

export type TrackFailureResponse = {
  locked: boolean;
  // Backend currently returns `attempts` (running count); legacy spec was
  // `attemptsRemaining`. Only `locked` is consumed by the sign-in flow today.
  attempts?:          number;
  attemptsRemaining?: number;
};

export type RegisterInput = {
  firstName: string;
  lastName:  string;
  email:     string;
  password:  string;
};

export type RegisterResponse = {
  message: string;
};

export const register = (input: RegisterInput, signal?: AbortSignal): Promise<RegisterResponse> =>
  request<RegisterResponse>({
    method: 'POST',
    path:   '/auth/register',
    auth:   false,
    body:   input,
    signal,
  });

export const trackFailure = (email: string, signal?: AbortSignal): Promise<TrackFailureResponse> =>
  request<TrackFailureResponse>({
    method: 'POST',
    path:   '/auth/track-failure',
    auth:   false,
    body:   { email },
    signal,
  });

export const passwordReset = (email: string, signal?: AbortSignal): Promise<void> =>
  request<void>({
    method: 'POST',
    path:   '/auth/password-reset',
    auth:   false,
    body:   { email },
    signal,
  });

export const logout = (signal?: AbortSignal): Promise<void> =>
  request<void>({
    method: 'POST',
    path:   '/auth/logout',
    signal,
  });
