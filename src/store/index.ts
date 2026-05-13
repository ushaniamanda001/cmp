// Zustand stores live as one file per slice and re-export from here.
// Pattern: `import { useUiStore } from '@store';`
//
// Scope: client-side UI/ephemeral state only. Server state stays in React
// Query (App.tsx → QueryClientProvider); auth/session stays in AuthContext
// (src/navigation/authContext.tsx).
export { useUiStore } from './uiStore';
