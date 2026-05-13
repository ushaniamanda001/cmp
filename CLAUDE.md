# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**EduPath** — an Expo / React Native (TypeScript, RN 0.81, Expo SDK 54, React 19.1) learning app. The repo name is `cmp`; the public app slug is `edupath`.

The app is **mid-migration** from in-memory mocks to a live REST backend + Firebase Auth. `.claude/SPEC.md` is the API contract, `.claude/plan.md` is the PR-sized execution plan, and `.claude/Sprints/sprint-NN-*.md` track per-sprint scope. Sprint 1 has shipped the foundation (env plumbing, React Query, the API client seam, Firebase init); screens still read from the legacy mock services and will migrate sprint-by-sprint per the plan.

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

Tests use `babel-jest` with `babel-preset-expo` (see `jest.config.js`); `jest.setup.js` seeds a default `EXPO_PUBLIC_API_BASE_URL` and `global.__DEV__` so modules that read env at import time can be required from tests. Network tests mock `global.fetch` directly rather than wrapping the client.

## Architecture

### Navigation tree (the spine of the app)

`App.tsx` → `SafeAreaProvider` → `RootNavigator`, which wraps the tree in `AuthProvider` + `NavigationContainer` and **branches on `currentUser.roles[]` membership (role-based routing)** — there is no single "signed-in stack":

- `currentUser == null` → `AuthStack`: `Onboarding`, `SignIn`, `Register`
- `currentUser.roles.includes('super_admin')` → `SuperAdminStack`: its own `Dashboard` (`SuperAdminDashboardScreen`) plus admin management (`AdminList`, `CreateAdmin`, `AdminDetail`, `AuditLog`) **plus all Admin screens reused as child routes**
- `currentUser.roles.includes('admin')` → `AdminStack`: `Dashboard`, `PendingRegistrations`, `EnrollmentRequests`, `StudentsList`, `StudentDetail`, `CoursesList`, `CourseEditor`, `CoursePreview`
- fallthrough (`'student'` only) → `AppStack`:
  - `Tabs` (`AppTabs` bottom tabs: `Home`, `Catalog`, `MyCourses`, `Notifications`, `Profile`) — uses the custom `Tabbar` component and shows badges via `<Tabbar badges={{ Notifications: 3 }} />`
  - Modal/detail screens stacked over the tabs: `CourseDetail`, `LessonPlayer` (slide-from-bottom), `Search`, `Settings`, `Certificates`, `CoursePreview`, `EditProfile`, `ChangePassword` (learner-facing voluntary password change)

**Role-array gating** (SPEC §7.4): a promoted student carries `roles: ['student', 'admin']` and lands in `AdminStack`. The `role` field is the primary role; `roles[]` is the full set. There is **no forced first-login password-change branch** — that flow was dropped per `plan.md` §9 row 1 (option C); admins issue strong initial passwords and users change voluntarily.

`src/navigation/types.ts` is the single source of truth for param lists (`AuthStackParamList`, `AppTabsParamList`, `AppStackParamList`, `AdminStackParamList`, `SuperAdminStackParamList`). When adding a screen, update **both** the relevant navigator and the param list type. Several Admin screens are reused by `SuperAdminStack`, so their param shapes must stay compatible across both lists.

Auth state lives in `src/navigation/authContext.tsx` (in-memory `useState`, no persistence). `useAuth()` exposes `currentUser`, `signedIn`, `signIn(email, password)` (async — Firebase + `GET /me` per SPEC §2.1; returns `SignInResult` — `{ ok: true, user } | { ok: false, reason }` with reason ∈ `not_found | bad_password | suspended | pending | rejected | locked`), `signOut` (async — `POST /auth/logout` + Firebase `signOut`), `changePassword(newPassword)` (async — `POST /me/change-password`), `registerStudent({ firstName, lastName, email, password })` (mirrors signup into the mock store; the real POST happens directly from `RegisterScreen`), `sendPasswordResetEmail(email)` (async — `POST /auth/password-reset`), `updateProfile({ firstName?, lastName?, email?, profilePhotoUrl? })` (async — `PATCH /me`; `city` is FE-only per SPEC §4.1 and is not sent), and `refresh(user)`. Sign-in maps Firebase error codes → `SignInResult.reason` via `mapFirebaseErrorCode`; `POST /auth/track-failure { email }` is called on every failed attempt and a `{ locked: true }` response wins over the Firebase code.

### Path aliases — keep three files in sync

Imports use `@components/*`, `@screens/*`, `@navigation/*`, `@services/*`, `@hooks/*`, `@store/*`, `@utils/*`, `@models/*`, `@constants/*`, `@assets/*`, `@data/*`.

These aliases are declared in **three** places and must match:
- `tsconfig.json` `compilerOptions.paths` (TS compiler / editors)
- `babel.config.js` via `babel-plugin-module-resolver` (Metro at runtime)
- `jest.config.js` `moduleNameMapper` (Jest module resolution)

Note `@models/*` → `src/types/*` (not `src/models/*`). If you add a new alias, edit all three.

### Data layer — two coexisting modes (mocks today, REST tomorrow)

The codebase has **both** a legacy in-memory mock layer (live, still wired to every screen) and a new HTTP client seam (live, not yet wired to screens). Per `.claude/plan.md`, screens migrate sprint-by-sprint; do not delete a mock service until the corresponding screens read from the API.

**Legacy mocks (still authoritative for screens):**
- `src/data/` — static mock collections (`COURSES`, `NOTIFS`, `CERTIFICATES`, `USER`) for the learner-facing UI.
- `src/services/admin/` — in-memory services that simulate server behavior for Admin / Super Admin / auth flows:
  - `adminService.ts` owns the users store, password-policy enforcement, the audit log, admin notifications, and failed-attempt tracking. The failed-attempt window mirrors a Firebase Auth abuse-detection profile (10 attempts / 15 minutes per email → `locked`).
  - `moduleService.ts` owns the enrollments store, the admin-side courses store (`AdminCourse`, distinct from the learner-facing `Course` in `src/data/courses.ts`), and dashboard counts. It imports from `adminService` via the `_admin` namespace — keep that one-way dependency.
  - Reflect server-style behavior: throw `ConflictError` on duplicates, record an `AuditEvent` for every mutation that a real backend would log, and refuse destructive actions that would leave zero active super admins.
- `src/store/index.ts` is a barrel that re-exports zustand slices (one file per slice). `uiStore.ts` is the first slice — it owns ephemeral UI state (currently `tabBadges`, a `Partial<Record<TabName, number>>` with `setTabBadge` / `clearTabBadge` actions). Scope discipline: zustand for client-only UI state, **React Query for server state, `AuthContext` for auth/session** — do not mix the three. Import as `import { useUiStore } from '@store';` (the `/index` lookup resolves through the alias).

Mock state does **not** persist across Metro reloads — that's intentional.

**Seed accounts for manual testing** (defined in `seedUsers` inside `adminService.ts`):
- Super admin — `root@edupath.app` / `Root!Pass123`
- Admin (approved) — `priya.admin@edupath.app` / `Admin!Pass123`
- Admin (suspended, for testing rejection paths) — `daniel.admin@edupath.app` / `Admin!Pass123`
- Student — `anjali.silva@futurecx.com` / `Learner!Pass1`

These only work against the **mock `authenticate()`** in `adminService.ts`. Once sign-in flips to Firebase (which it has — `authContext.signIn` calls `signInWithEmailAndPassword`), they stop being accepted. The student seed user shares the same `uid` (`u_learner_demo`) as the `USER` mock in `src/data/user.ts` — these two records intentionally coincide.

### API client (`src/services/api/`) — new, Sprint 1

- `client.ts` exposes a single `request<T>({ method, path, query?, body?, multipart?, auth?, signal? })` that builds URLs from `env.apiBaseUrl`, attaches `X-Request-Id` (UUID v4), and parses the backend's standard `{ error: { code, message, details? }, requestId }` envelope into `ApiError` (`errors.ts`). Behaviors that are easy to miss: on `401` with auth required it retries **once** with `forceRefresh: true` on the token provider; on `429` with a short `Retry-After` (≤ 5 s) it sleeps once then surfaces; `204` and empty-body 2xx return `undefined as T`.
- `setAuthTokenProvider(provider)` is the seam. Until wired by Sprint 2, no provider is registered and the client omits `Authorization`. `firebase.ts` exports `firebaseTokenProvider` which calls `user.getIdToken(forceRefresh)`.
- `endpoints/` is intentionally empty — per-endpoint groups (`auth.ts`, `me.ts`, `courses.ts`, …) land sprint-by-sprint; see the file's comment header for the schedule.
- `firebase.ts` lazily initializes the JS SDK from `env.firebase.*` and throws if config is missing — that's deliberate to prevent silent "no-auth" mode. Call `isFirebaseConfigured()` before invoking it.
- React Query is mounted at the root (`App.tsx` → `QueryClientProvider`) with defaults `staleTime: 30_000`, `queries.retry: 1`, `mutations.retry: 0`. Use it for API reads/writes; do not introduce a parallel cache.

### Env vars (`src/constants/env.ts`)

All runtime config is `EXPO_PUBLIC_*` (see `.env.example`). Expo SDK 49+ **inlines literal `process.env.EXPO_PUBLIC_*` reads at build time**, which breaks Jest overrides. To preserve runtime reads, this file destructures `const pEnv = process.env` and reads through `pEnv.EXPO_PUBLIC_X` — keep this pattern; do not "simplify" it back to literal access. `env.apiBaseUrl` is required (throws on miss); Firebase fields are optional until the Firebase project exists (Sprint 2).

### DevSmokeScreen (temporary)

`src/screens/DevSmoke/DevSmokeScreen.tsx` is a `__DEV__`-only smoke screen for the API client. It is not registered in any navigator and exists only for Sprint 1 verification. Sprint 2 replaces it with the real SignIn flow; delete it then.

### Domain types

`src/types/` (aliased as `@models/*`) defines and re-exports `User` (with `uid` not `id`, `UserRole = 'super_admin' | 'admin' | 'student'`, `UserStatus = 'approved' | 'suspended' | 'pending_approval' | 'rejected'`, `roles: UserRole[]`, `UserStats`, `profilePhotoUrl` not `avatarUri`), audit types (`AuditAction`, `AuditEvent`, `AuditFilter`, `AdminNotification` — these still use `userId`/`actorId`/`targetId` field names that *hold* uid values; per SPEC §4 they migrate to `*Uid` names in Sprint 8), enrollment / admin-course types (`EnrollmentRequest`, `EnrollmentStatus`, `AdminCourse`, `AdminCourseStatus` — pre-Sprint-5 names like `learnerId/learnerName/learnerEmail` are still in place; SPEC §4.4 renames them to `studentUid` etc.), and the learner-facing `Course`, `Certificate`, `Notification`. `Course` is referenced from navigation param lists (e.g. `CourseDetail: { course: Course }`), so changing it ripples through navigation typing. `User.name` is a derived field (`firstName + ' ' + lastName`) — populate it via the `mkUser` helper in `adminService.ts` rather than setting it by hand; `mkUser` also defaults `roles: [u.role]` when not provided.

Friendly status labels live in `@utils/userStatusLabel.ts` (e.g. `approved → "Active"`, `pending_approval → "Pending approval"`). API error → user-facing copy lives in `@utils/apiErrorMessages.ts` (SPEC §10 mapping table; use `apiErrorMessage(err)` for toast/banner copy and `fieldErrorsLine(err)` to render inline `VALIDATION_ERROR.details`).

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
