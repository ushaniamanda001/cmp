// Typed accessors for EXPO_PUBLIC_* environment variables.
//
// Expo SDK 49+ inlines literal `process.env.EXPO_PUBLIC_*` references at
// build time. That's great for production bundles but inconvenient for
// jest, where the test process needs to override the value. We use a
// destructured handle (`pEnv`) so the babel-preset-expo plugin does not
// match the literal access pattern and the read happens at runtime.

const pEnv: NodeJS.ProcessEnv = process.env;

const required = (name: string, value: string | undefined): string => {
  if (!value || value.length === 0) {
    throw new Error(
      `Missing required env variable: ${name}. ` +
        `Add it to .env (see .env.example) and restart Expo.`,
    );
  }
  return value;
};

const optional = (value: string | undefined): string | null => {
  if (!value || value.length === 0) return null;
  return value;
};

const stripTrailingSlash = (s: string): string => s.replace(/\/+$/, '');

export const env = {
  apiBaseUrl: stripTrailingSlash(
    required('EXPO_PUBLIC_API_BASE_URL', pEnv.EXPO_PUBLIC_API_BASE_URL),
  ),
  firebase: {
    apiKey:            optional(pEnv.EXPO_PUBLIC_FB_API_KEY),
    authDomain:        optional(pEnv.EXPO_PUBLIC_FB_AUTH_DOMAIN),
    projectId:         optional(pEnv.EXPO_PUBLIC_FB_PROJECT_ID),
    storageBucket:     optional(pEnv.EXPO_PUBLIC_FB_STORAGE_BUCKET),
    messagingSenderId: optional(pEnv.EXPO_PUBLIC_FB_MESSAGING_SENDER_ID),
    appId:             optional(pEnv.EXPO_PUBLIC_FB_APP_ID),
  },
} as const;

// TEMP: appId requirement dropped so sign-in works without an Analytics/
// Crashlytics-grade Firebase Web app registered. signInWithEmailAndPassword
// only needs apiKey + authDomain + projectId. Restore the appId check before
// wiring any Firebase product that needs it (Analytics, Crashlytics, FCM).
export const isFirebaseConfigured = (): boolean =>
  env.firebase.apiKey !== null &&
  env.firebase.authDomain !== null &&
  env.firebase.projectId !== null;
