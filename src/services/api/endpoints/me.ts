import type { User } from '@models/user';
import { request } from '../client';

// Re-export the canonical User type — the API now returns User directly per
// SPEC §4.1, no adapter needed.
export type ApiUser = User;

export type PatchMeBody = {
  firstName?:      string;
  lastName?:       string;
  email?:          string;
  profilePhotoUrl?: string | null;
};

export const get = (signal?: AbortSignal): Promise<User> =>
  request<User>({ method: 'GET', path: '/me', signal });

export const patch = (body: PatchMeBody, signal?: AbortSignal): Promise<User> =>
  request<User>({ method: 'PATCH', path: '/me', body, signal });

export const changePassword = (newPassword: string, signal?: AbortSignal): Promise<void> =>
  request<void>({
    method: 'POST',
    path:   '/me/change-password',
    body:   { newPassword },
    signal,
  });
