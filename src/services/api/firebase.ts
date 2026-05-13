// Firebase Auth initialization (Sprint 1 — JS SDK fallback path).
//
// Sprint 1's job is the seam; Sprint 2 wires authContext to it. Config
// values come from .env (EXPO_PUBLIC_FB_*). If the values are absent
// (likely until the Firebase project exists) calling getFirebaseAuth()
// throws — that's the right behavior because it prevents accidental
// "silent no-auth" mode at runtime.

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { env, isFirebaseConfigured } from '@constants/env';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

const ensureInitialized = (): { app: FirebaseApp; auth: Auth } => {
  if (!isFirebaseConfigured()) {
    throw new Error(
      'Firebase is not configured. Fill in EXPO_PUBLIC_FB_* in .env and restart Expo. ' +
        'See .claude/Sprints/sprint-02-auth-and-types.md for the Sprint 2 wiring.',
    );
  }
  if (!app) {
    const existing = getApps();
    app = existing.length > 0 ? existing[0] : initializeApp({
      apiKey:            env.firebase.apiKey!,
      authDomain:        env.firebase.authDomain!,
      projectId:         env.firebase.projectId!,
      storageBucket:     env.firebase.storageBucket ?? undefined,
      messagingSenderId: env.firebase.messagingSenderId ?? undefined,
      appId:             env.firebase.appId ?? undefined,
    });
  }
  if (!auth) {
    auth = getAuth(app);
  }
  return { app, auth };
};

export const getFirebaseAuth = (): Auth => ensureInitialized().auth;

// Token provider plugged into the API client. Returns null when no user
// is signed in (the client then omits the Authorization header).
export const firebaseTokenProvider = async (
  opts: { forceRefresh: boolean },
): Promise<string | null> => {
  const a = getFirebaseAuth();
  const user = a.currentUser;
  if (!user) return null;
  return user.getIdToken(opts.forceRefresh);
};
