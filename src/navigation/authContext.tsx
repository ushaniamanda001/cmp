import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type Auth,
} from 'firebase/auth';
import type { User } from '@models/user';
import { registerLearner as svcRegisterLearner } from '@services/admin';
import { auth as authApi, me as meApi, isApiError } from '@services/api';
import { getFirebaseAuth } from '@services/api/firebase';

export type SignInFailureReason =
  | 'not_found'
  | 'bad_password'
  | 'suspended'
  | 'pending'
  | 'rejected'
  | 'locked';

export type SignInResult =
  | { ok: true; user: User }
  | { ok: false; reason: SignInFailureReason };

type AuthState = {
  currentUser: User | null;
  signedIn: boolean;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => Promise<void>;
  changePassword: (newPassword: string) => Promise<User>;
  registerStudent: (input: { firstName: string; lastName: string; email: string; password: string }) => User;
  sendPasswordResetEmail: (email: string) => Promise<void>;
  refresh: (user: User) => void;
  updateProfile: (patch: {
    firstName?: string;
    lastName?: string;
    email?: string;
    profilePhotoUrl?: string | null;
  }) => Promise<User>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

// SPEC §2.4 — Firebase error code → SignInResult.reason. Unmapped codes fall
// through to `bad_password` because all remaining auth/* codes that reach this
// point indicate "credentials don't work" of some kind.
const mapFirebaseErrorCode = (code: string): SignInFailureReason => {
  switch (code) {
    case 'auth/user-not-found':    return 'not_found';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-email':     return 'bad_password';
    case 'auth/user-disabled':     return 'locked';
    case 'auth/too-many-requests': return 'locked';
    default:                       return 'bad_password';
  }
};

// API user.status → SignInResult.reason for non-approved accounts that
// successfully authenticated with Firebase. The reason names remain in the
// frontend's pre-rename vocabulary (`pending`, not `pending_approval`) because
// they drive UI copy in SignInScreen — keeping the reason union stable means
// no UI change needed.
const statusBlockReason = (status: User['status']): SignInFailureReason | null => {
  switch (status) {
    case 'suspended':        return 'suspended';
    case 'pending_approval': return 'pending';
    case 'rejected':         return 'rejected';
    case 'approved':         return null;
  }
};

export const AuthProvider = ({ children }: { children: React.ReactNode }): JSX.Element => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const signIn = useCallback(async (email: string, password: string): Promise<SignInResult> => {
    if (__DEV__) console.log('[auth] signIn() start', { email });
    let fbAuth: Auth;
    try {
      fbAuth = getFirebaseAuth();
    } catch (e) {
      if (__DEV__) console.log('[auth] getFirebaseAuth threw — Firebase not configured', { message: (e as Error).message });
      // Surface configuration errors to the screen so the user knows to fill
      // in .env rather than seeing a generic "bad_password".
      throw e;
    }

    // Step 1: Firebase sign-in.
    try {
      await signInWithEmailAndPassword(fbAuth, email, password);
      if (__DEV__) console.log('[auth] Firebase signIn OK');
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      if (__DEV__) console.log('[auth] Firebase signIn failed', { code, message: (e as Error).message });
      // Step 1b: report the failed attempt to the backend so it can lock the
      // account after 10 attempts in 15 min (SPEC §2.1, §2.4).
      try {
        const r = await authApi.trackFailure(email);
        if (__DEV__) console.log('[auth] trackFailure result', r);
        if (r.locked) return { ok: false, reason: 'locked' };
      } catch (te) {
        if (__DEV__) console.log('[auth] trackFailure call errored', { message: (te as Error).message });
        // Backend may be unreachable or the endpoint not yet deployed.
        // Don't mask the original Firebase error in that case.
      }
      const reason = mapFirebaseErrorCode(code);
      if (__DEV__) console.log('[auth] mapped reason', { reason });
      return { ok: false, reason };
    }

    // Step 2: load the profile from /me. If this fails, undo Firebase sign-in
    // to avoid a half-authenticated state.
    let user: User;
    try {
      user = await meApi.get();
      if (__DEV__) console.log('[auth] /me OK', { uid: user.uid, role: user.role, roles: user.roles, status: user.status });
    } catch (e) {
      if (__DEV__) console.log('[auth] /me failed', { isApiError: isApiError(e), status: isApiError(e) ? e.status : undefined, message: (e as Error).message });
      await firebaseSignOut(fbAuth).catch(() => undefined);
      if (isApiError(e) && e.status === 401) {
        return { ok: false, reason: 'bad_password' };
      }
      throw e;
    }

    // Step 3: gate on account status. Non-approved accounts must sign out
    // before returning the reason so the next attempt is clean.
    const blocked = statusBlockReason(user.status);
    if (blocked !== null) {
      if (__DEV__) console.log('[auth] account blocked by status', { status: user.status, reason: blocked });
      await firebaseSignOut(fbAuth).catch(() => undefined);
      await authApi.logout().catch(() => undefined);
      return { ok: false, reason: blocked };
    }

    if (__DEV__) console.log('[auth] signIn() success', { uid: user.uid });
    setCurrentUser(user);
    return { ok: true, user };
  }, []);

  const signOut = useCallback(async () => {
    // Best effort — server logout revokes the refresh token. If it fails
    // (network, 401 from an already-expired token), still clear local state.
    await authApi.logout().catch(() => undefined);
    try {
      await firebaseSignOut(getFirebaseAuth());
    } catch {
      // Firebase not configured or already signed out — fine.
    }
    setCurrentUser(null);
  }, []);

  const changePassword = useCallback(async (newPassword: string): Promise<User> => {
    if (!currentUser) throw new Error('Not signed in');
    await meApi.changePassword(newPassword);
    return currentUser;
  }, [currentUser]);

  const registerStudent = useCallback(
    (input: { firstName: string; lastName: string; email: string; password: string }): User => {
      // RegisterScreen POSTs directly to the backend's /auth/register endpoint
      // (legacy pre-Sprint-1 path, still in use). This call only mirrors the
      // signup into the in-memory mock store so the PendingRegistrations
      // demo UI continues to surface it. Will be removed once the admin
      // queues migrate to the API in Sprint 6.
      return svcRegisterLearner(input);
    },
    [],
  );

  const sendPasswordResetEmail = useCallback(async (email: string) => {
    await authApi.passwordReset(email);
  }, []);

  const refresh = useCallback((user: User) => setCurrentUser(user), []);

  const updateProfile = useCallback(
    async (patch: {
      firstName?: string;
      lastName?: string;
      email?: string;
      profilePhotoUrl?: string | null;
    }): Promise<User> => {
      if (!currentUser) throw new Error('Not signed in');
      const updated = await meApi.patch(patch);
      setCurrentUser(updated);
      return updated;
    },
    [currentUser],
  );

  const value = useMemo<AuthState>(
    () => ({
      currentUser,
      signedIn: currentUser !== null,
      signIn,
      signOut,
      changePassword,
      registerStudent,
      sendPasswordResetEmail,
      refresh,
      updateProfile,
    }),
    [currentUser, signIn, signOut, changePassword, registerStudent, sendPasswordResetEmail, refresh, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthState => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
