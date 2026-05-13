import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { User } from '@models/user';
import {
  authenticate,
  changePassword as svcChangePassword,
  registerLearner as svcRegisterLearner,
  sendPasswordResetEmail as svcResetEmail,
  updateProfile as svcUpdateProfile,
} from '@services/admin';

export type SignInResult =
  | { ok: true; user: User }
  | { ok: false; reason: 'not_found' | 'bad_password' | 'suspended' | 'pending' | 'rejected' | 'locked' };

type AuthState = {
  currentUser: User | null;
  signedIn: boolean;
  signIn: (email: string, password: string) => SignInResult;
  signOut: () => void;
  changePassword: (newPassword: string) => User;
  registerLearner: (input: { firstName: string; lastName: string; email: string; password: string }) => User;
  sendPasswordResetEmail: (email: string) => void;
  refresh: (user: User) => void;
  updateProfile: (patch: {
    firstName?: string;
    lastName?: string;
    email?: string;
    city?: string;
    avatarUri?: string | null;
  }) => User;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }): JSX.Element => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const signIn = useCallback((email: string, password: string): SignInResult => {
    const r = authenticate(email, password);
    if (r.ok) setCurrentUser(r.user);
    return r.ok ? { ok: true, user: r.user } : { ok: false, reason: r.reason };
  }, []);

  const signOut = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const changePassword = useCallback((newPassword: string): User => {
    if (!currentUser) throw new Error('Not signed in');
    const updated = svcChangePassword(currentUser.id, newPassword);
    setCurrentUser(updated);
    return updated;
  }, [currentUser]);

  const registerLearner = useCallback(
    (input: { firstName: string; lastName: string; email: string; password: string }): User => {
      return svcRegisterLearner(input);
    },
    [],
  );

  const sendPasswordResetEmail = useCallback((email: string) => {
    svcResetEmail(email);
  }, []);

  const refresh = useCallback((user: User) => setCurrentUser(user), []);

  const updateProfile = useCallback(
    (patch: {
      firstName?: string;
      lastName?: string;
      email?: string;
      city?: string;
      avatarUri?: string | null;
    }): User => {
      if (!currentUser) throw new Error('Not signed in');
      const updated = svcUpdateProfile(currentUser.id, patch);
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
      registerLearner,
      sendPasswordResetEmail,
      refresh,
      updateProfile,
    }),
    [currentUser, signIn, signOut, changePassword, registerLearner, sendPasswordResetEmail, refresh, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthState => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
