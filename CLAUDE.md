# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**EduPath** — an Expo / React Native (TypeScript, RN 0.73, Expo SDK 50) learning app. The repo name is `cmp`; the public app slug is `edupath`.

## Commands

```bash
npm start          # expo start (Metro bundler)
npm run android    # expo start --android
npm run ios        # expo start --ios
npm run web        # expo start --web
npm test           # jest
npm run typecheck  # tsc --noEmit
npm run lint       # eslint . --ext .ts,.tsx  (note: no eslint config is currently committed)
```

Run a single test: `npx jest __tests__/App.test.tsx` (or `npx jest -t "<test name>"`).

## Architecture

### Navigation tree (the spine of the app)

`App.tsx` → `SafeAreaProvider` → `RootNavigator`, which wraps the tree in `AuthProvider` + `NavigationContainer` and **switches on `signedIn`**:

- **Not signed in** → `AuthStack`: `Onboarding`, `SignIn`
- **Signed in** → `AppStack`: a native stack containing
  - `Tabs` (the `AppTabs` bottom tab navigator: `Home`, `Catalog`, `MyCourses`, `Notifications`, `Profile`) — uses the custom `Tabbar` component (`src/components/Tabbar`) and shows badges via `<Tabbar badges={{ Notifications: 3 }} />`
  - Modal/detail screens stacked on top of the tabs: `CourseDetail`, `LessonPlayer` (slide-from-bottom), `Search`, `Settings`, `Certificates`

`src/navigation/types.ts` is the source of truth for param lists (`AuthStackParamList`, `AppTabsParamList`, `AppStackParamList`). When adding a screen, update both the relevant navigator and the param list type.

Auth state lives in `src/navigation/authContext.tsx` as an in-memory `useState` boolean (no persistence yet). `useAuth()` exposes `signedIn`, `signIn()`, `signOut()`.

### Path aliases — keep two files in sync

Imports use `@components/*`, `@screens/*`, `@navigation/*`, `@services/*`, `@hooks/*`, `@store/*`, `@utils/*`, `@types/*`, `@constants/*`, `@assets/*`, `@config/*`, `@data/*`.

These aliases are declared **twice** and must match:
- `tsconfig.json` `compilerOptions.paths` (for the TS compiler / editors)
- `babel.config.js` via `babel-plugin-module-resolver` (for Metro at runtime)

If you add a new alias, edit both.

### Data layer (currently mocked)

- `src/data/` exports static mock collections (`COURSES`, `NOTIFS`, `CERTIFICATES`, `USER`) consumed directly by screens.
- `src/services/api/` contains an axios client (`client.ts`) configured from `src/config/env.ts` (`API_BASE_URL`, `API_TIMEOUT`, `APP_ENV`) and an `endpoints.ts` stub. The API layer is scaffolded but not yet wired into screens — screens read from `@data/*` today. Replace mock reads with `apiClient` calls when backend endpoints land.
- `src/store/index.ts` is an empty placeholder (`export {}`) — no global store yet; component-local state + React Context is the current pattern.

### Domain types

`src/types/` defines `Course`, `Certificate`, `Notification`, `User`. `Course` is referenced from navigation param lists (e.g. `CourseDetail: { course: Course }`), so changing it ripples through navigation typing.

### Theme

`src/constants/theme.ts` is the single design-token source: `colors`, `courseGradients`, `spacing`, `radii`, `fontFamily`, `fontSize`, `lineHeight`, `shadows`, and an aggregated `theme` object. Use these tokens rather than hard-coding values — components consume them directly (e.g. `colors.primary` in `App.tsx` for the status bar).

### Components

Reusable UI lives in `src/components/<Component>/` and is re-exported from `src/components/index.ts`. Examples: `Button`, `AppBar`, `CourseCard`, `Tabbar`, `MiniPlayer`, `HeroDark`, `LogoMark` (which also exports `LogoLockup`).

## `src/primary-designs/` — design handoff, not app code

This folder is a **handoff bundle from Claude Design (claude.ai/design)** containing HTML/CSS/JS prototypes (`project/index.html` and friends). It is **excluded from `tsconfig.json`** and is not part of the running app.

- Treat it as the visual spec: read the HTML/CSS directly to understand intended layout, colors, and dimensions, then implement in React Native using the theme tokens above.
- Don't import from it, don't render it, don't take screenshots of it unless the user explicitly asks.
- See `src/primary-designs/README.md` for the full handoff notes.
