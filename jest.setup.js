// Runs before each test file. Provide reasonable defaults for any
// EXPO_PUBLIC_* variable the code under test reads at module load time.
// Individual tests can still override via process.env.* before re-importing
// if they need a specific value.

process.env.EXPO_PUBLIC_API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://test.local/api/v1';

// React Native expects __DEV__ to be defined as a global. Match Metro's
// behavior of `true` for dev/test runs.
// eslint-disable-next-line no-undef
global.__DEV__ = true;
