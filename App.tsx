import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RootNavigator from './src/navigation/RootNavigator';
import { colors } from './src/constants/theme';
import { setAuthTokenProvider } from '@services/api';
import { firebaseTokenProvider } from '@services/api/firebase';
import { isFirebaseConfigured } from '@constants/env';

// Register the Firebase ID token provider for authed API calls.
// Skipped when Firebase env is empty so unauthed paths (track-failure,
// password-reset) still work without a configured project.
if (isFirebaseConfigured()) {
  setAuthTokenProvider(firebaseTokenProvider);
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry:     1,
    },
    mutations: {
      retry: 0,
    },
  },
});

const App = (): JSX.Element => {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
        <RootNavigator />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
};

export default App;
