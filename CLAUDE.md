# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**EduPath** — an Expo / React Native (TypeScript, RN 0.81, Expo SDK 54, React 19.1) learning app. The repo name is `cmp`; the public app slug is `edupath`.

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

`App.tsx` → `SafeAreaProvider` → `RootNavigator`, which wraps the tree in `AuthProvider` + `NavigationContainer` and **branches on `currentUser` (role-based routing)** — there is no single "signed-in stack":

- `currentUser == null` → `AuthStack`: `Onboarding`, `SignIn`, `Register`
- `currentUser.mustChangePassword` → renders `ChangePasswordScreen` directly (no navigator) — forced first-login flow for admin-created accounts
- `currentUser.role === 'super_admin'` → `SuperAdminStack`: admin management (`AdminList`, `CreateAdmin`, `AdminDetail`, `AuditLog`) **plus all Admin screens reused as child routes**
- `currentUser.role === 'admin'` → `AdminStack`: `Dashboard`, `PendingRegistrations`, `EnrollmentRequests`, `StudentsList`, `StudentDetail`, `CoursesList`, `CourseEditor`, `CoursePreview`
- `currentUser.role === 'learner'` → `AppStack`:
  - `Tabs` (`AppTabs` bottom tabs: `Home`, `Catalog`, `MyCourses`, `Notifications`, `Profile`) — uses the custom `Tabbar` component and shows badges via `<Tabbar badges={{ Notifications: 3 }} />`
  - Modal/detail screens stacked over the tabs: `CourseDetail`, `LessonPlayer` (slide-from-bottom), `Search`, `Settings`, `Certificates`, `CoursePreview`

`src/navigation/types.ts` is the single source of truth for param lists (`AuthStackParamList`, `AppTabsParamList`, `AppStackParamList`, `AdminStackParamList`, `SuperAdminStackParamList`). When adding a screen, update **both** the relevant navigator and the param list type. Several Admin screens are reused by `SuperAdminStack`, so their param shapes must stay compatible across both lists.

Auth state lives in `src/navigation/authContext.tsx` (in-memory `useState`, no persistence). `useAuth()` exposes `currentUser`, `signedIn`, `signIn(email, password)` (returns `SignInResult` — `{ ok: true, user } | { ok: false, reason }` with reason ∈ `not_found | bad_password | suspended | pending | rejected | locked`), `signOut`, `changePassword(newPassword)`, `registerLearner({ firstName, lastName, email, password })`, `sendPasswordResetEmail(email)`, and `refresh(user)`. All side-effectful methods delegate to `@services/admin`.

### Path aliases — keep two files in sync

Imports use `@components/*`, `@screens/*`, `@navigation/*`, `@services/*`, `@hooks/*`, `@store/*`, `@utils/*`, `@models/*`, `@constants/*`, `@assets/*`, `@data/*`.

These aliases are declared **twice** and must match:
- `tsconfig.json` `compilerOptions.paths` (for the TS compiler / editors)
- `babel.config.js` via `babel-plugin-module-resolver` (for Metro at runtime)

If you add a new alias, edit both.

### Data layer

**This project is frontend-only by design.** No backend, no API client, no real network calls. Screens read from two sources:

- `src/data/` — static mock collections (`COURSES`, `NOTIFS`, `CERTIFICATES`, `USER`) for the learner-facing UI.
- `src/services/admin/` — in-memory mock services that simulate "server" behavior for the Admin / Super Admin / authentication flows:
  - `adminService.ts` owns the users store, password-policy enforcement, the audit log, admin notifications, and failed-attempt tracking. The failed-attempt window mirrors a Firebase Auth abuse-detection profile (10 attempts / 15 minutes per email → `locked`).
  - `moduleService.ts` owns the enrollments store, the admin-side courses store (`AdminCourse`, distinct from the learner-facing `Course` in `src/data/courses.ts`), and dashboard counts. It imports from `adminService` via the `_admin` namespace — keep that one-way dependency.
  - Reflect server-style behavior: throw `ConflictError` on duplicates, record an `AuditEvent` for every mutation that a real backend would log, and refuse destructive actions that would leave zero active super admins.
- `src/store/index.ts` is an empty placeholder. No global store yet; React Context + component state is the pattern.

State does **not** persist across Metro reloads — that's intentional. When a spec mentions backend-only operations (Firebase Admin SDK, Express middleware, persistent DB), implement the equivalent UX flow against the admin services instead.

**Seed accounts for manual testing** (defined in `seedUsers` inside `adminService.ts`):
- Super admin — `root@edupath.app` / `Root!Pass123`
- Admin (active) — `priya.admin@edupath.app` / `Admin!Pass123`
- Admin (suspended, for testing rejection paths) — `daniel.admin@edupath.app` / `Admin!Pass123`
- Learner — `anjali.silva@futurecx.com` / `Learner!Pass1`

The learner seed user shares the same `id` (`u_learner_demo`) as the `USER` mock in `src/data/user.ts` — these two records intentionally coincide.

### Domain types

`src/types/` (aliased as `@models/*`) defines and re-exports `User` (with `UserRole = 'super_admin' | 'admin' | 'learner'`, `UserStatus`, `UserStats`), audit types (`AuditAction`, `AuditEvent`, `AuditFilter`, `AdminNotification`), enrollment / admin-course types (`EnrollmentRequest`, `EnrollmentStatus`, `AdminCourse`, `AdminCourseStatus`), and the learner-facing `Course`, `Certificate`, `Notification`. `Course` is referenced from navigation param lists (e.g. `CourseDetail: { course: Course }`), so changing it ripples through navigation typing. `User.name` is a derived field (`firstName + ' ' + lastName`) — populate it via the `mkUser` helper in `adminService.ts` rather than setting it by hand.

### Theme

`src/constants/theme.ts` is the single design-token source: `colors`, `courseGradients`, `spacing`, `radii`, `fontFamily`, `fontSize`, `lineHeight`, `shadows`, and an aggregated `theme` object. Use these tokens rather than hard-coding values — components consume them directly (e.g. `colors.primary` in `App.tsx` for the status bar).

### Components

Reusable UI lives in `src/components/<Component>/` and is re-exported from `src/components/index.ts`. Examples: `Button`, `AppBar`, `CourseCard`, `Tabbar`, `MiniPlayer`, `HeroDark`, `LogoMark` (which also exports `LogoLockup`), `YouTubeEmbed`.

### Video embedding and password policy

Video playback is YouTube-only and goes through `YouTubeEmbed` (`src/components/YouTubeEmbed/`), which renders a `react-native-webview` pointed at `youtube-nocookie.com` so the raw URL is never exposed in the UI as text. URL/ID parsing lives in `@utils/youtube` (`parseYouTubeId` accepts `watch?v=`, `youtu.be/`, `embed/`, `shorts/`, or a bare 11-char ID).

Password rules are centralized in `@utils/passwordPolicy` — `checkPasswordPolicy(pwd)` returns `{ ok, reasons[] }` (≥10 chars, lower + upper + digit + symbol) and `passwordPolicyHint` is the human-readable summary used by registration / change-password screens. The admin service calls `checkPasswordPolicy` on every write; UI should call it too for inline validation rather than duplicating the regex.

## `src/primary-designs/` — design handoff, not app code

This folder is a **handoff bundle from Claude Design (claude.ai/design)** containing HTML/CSS/JS prototypes (`project/index.html` and friends). It is **excluded from `tsconfig.json`** and is not part of the running app.

- Treat it as the visual spec: read the HTML/CSS directly to understand intended layout, colors, and dimensions, then implement in React Native using the theme tokens above.
- Don't import from it, don't render it, don't take screenshots of it unless the user explicitly asks.
- See `src/primary-designs/README.md` for the full handoff notes.
