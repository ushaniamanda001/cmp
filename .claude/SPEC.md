# SPEC.md — Frontend ↔ Backend Integration Blueprint

**App:** EduPath (repo `cmp`) — Expo / React Native client
**Backend:** CMP `slp-backend` REST API v1.1.0 (Future CX Lanka)
**Base URL:** `https://api.yourdomain.com/api/v1` (prod) · `https://api-staging.yourdomain.com/api/v1` (staging) · `http://localhost:3000/api/v1` (dev)
**Auth:** Firebase Authentication (Bearer ID tokens)
**Status:** Blueprint — current frontend is mock-only (`src/services/admin/*`). This document is the recipe for replacing those mocks with real API calls.

---

## 0. Reading guide

This SPEC is organized into three layers:

1. **Foundation (§1–§4)** — config, auth, HTTP client, type mapping. Build these first; everything else depends on them.
2. **Domain integration (§5–§10)** — per-feature mapping from screens → endpoints → state. Implement in the order that matches your delivery priorities.
3. **Cross-cutting (§11–§14)** — pagination, errors, files, migration plan.

Throughout, **GAP** callouts flag where the current frontend type/shape diverges from the API contract and a decision is needed.

---

## 1. Stack additions

### 1.1 New runtime dependencies

| Package | Why |
|---|---|
| `firebase` (`@react-native-firebase/app` + `@react-native-firebase/auth` recommended for RN) | Bearer-token source. `user.getIdToken()` before each request. |
| `@tanstack/react-query` (recommended) | Cursor-paginated lists, cache invalidation around mutations, optimistic updates. Avoids hand-rolled hooks in every screen. |
| `expo-document-picker` | Picking PDF / DOC / DOCX for attachment uploads. |
| `expo-secure-store` | (Optional) persist last signed-in email; never persist tokens — Firebase SDK manages that. |
| `zod` (optional but recommended) | Validate API responses at the boundary, especially while backend is in flux. |

`expo-image-picker` and `react-native-webview` are already installed and remain in use (profile photo, YouTube embed).

### 1.2 Environment configuration

Add to `app.config.ts` / `app.json` `expo.extra` (read via `expo-constants`):

```ts
extra: {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,           // e.g. https://api-staging.yourdomain.com/api/v1
  firebase: {
    apiKey:            process.env.EXPO_PUBLIC_FB_API_KEY,
    authDomain:        process.env.EXPO_PUBLIC_FB_AUTH_DOMAIN,
    projectId:         process.env.EXPO_PUBLIC_FB_PROJECT_ID,
    storageBucket:     process.env.EXPO_PUBLIC_FB_STORAGE_BUCKET,
    messagingSenderId: process.env.EXPO_PUBLIC_FB_MESSAGING_SENDER_ID,
    appId:             process.env.EXPO_PUBLIC_FB_APP_ID,
  },
}
```

Expose typed accessors via a new `@constants/env.ts`. Do not import `process.env.*` directly from screens.

---

## 2. Authentication flow

### 2.1 Sign-in (replacing the mock `authenticate`)

The mock `signIn(email, password) → SignInResult` will be reimplemented to:

1. Call Firebase SDK `signInWithEmailAndPassword(auth, email, password)`.
2. On success → call `GET /me` with the fresh ID token to load the user profile.
3. On Firebase error → map to the existing `SignInResult.reason` union (see §2.4).
4. On any failure → call `POST /auth/track-failure { email }` so the backend can lock the account after 10 attempts in 15 min. If the response is `{ locked: true }`, surface that as `reason: 'locked'`.

```
SignIn screen
  ↓ email, password
authContext.signIn()
  ↓ Firebase SDK
[Firebase Auth]
  ↓ idToken
GET /api/v1/me  ──→ User profile  ──→ setCurrentUser
                           ↓
                       RootNavigator branches on role
```

### 2.2 Token plumbing — `getIdToken()` on every request

The HTTP client (§3) must call `auth.currentUser.getIdToken(/* forceRefresh = */ false)` immediately before each request. The Firebase SDK returns a cached token if it has ≥ 5 min of life left, otherwise refreshes silently. **Do not cache the token yourself.**

On a `401 INVALID_TOKEN` response:
1. Force-refresh once (`getIdToken(true)`).
2. Retry the request.
3. If still `401`, treat as session expiry → `signOut()` → navigate to `Onboarding`.

### 2.3 Sign-out

`authContext.signOut()` must:
1. Call `POST /auth/logout` (Bearer required) — revokes refresh tokens server-side.
2. Call Firebase SDK `signOut(auth)`.
3. Clear `currentUser` state.

### 2.4 Sign-in reason mapping

Keep the existing `SignInResult.reason` union — it drives copy on the SignIn screen. Backfill it from Firebase + API responses:

| Existing `reason` | Source after integration |
|---|---|
| `not_found` | Firebase `auth/user-not-found` |
| `bad_password` | Firebase `auth/wrong-password` or `auth/invalid-credential` |
| `suspended` | `GET /me` returns `status: "suspended"` → call `signOut()` and emit this reason |
| `pending` | `GET /me` returns `status: "pending_approval"` → same flow |
| `rejected` | `GET /me` returns `status: "rejected"` → same flow |
| `locked` | `POST /auth/track-failure` returned `{ locked: true }` OR Firebase `auth/user-disabled` |

**GAP — status enum rename:** Frontend uses `'active' | 'suspended' | 'pending' | 'rejected'`; API uses `'approved' | 'suspended' | 'pending_approval' | 'rejected'`. Migrate `UserStatus` in `src/types/user.ts` (see §4.1).

### 2.5 Forced first-login password change

The frontend has `User.mustChangePassword: boolean` which gates `RootNavigator` into rendering the standalone `ChangePasswordScreen`. **The API does not expose this flag.**

**Decision required** (pick one — recommendation in bold):
- **A. Server-side flag** — ask backend to add `mustChangePassword: boolean` to the `User` model. Cleanest. **(Recommended.)**
- B. Convention — treat any user with `passwordSetAt == null` or `lastLoginAt == null` as forced. Brittle.
- C. Drop the forced-change flow — admins set strong initial passwords; users change voluntarily via `POST /me/change-password`. Loses a useful security gate.

Until resolved, set `mustChangePassword: false` for everyone server-side and keep the flag client-side as a no-op stub.

---

## 3. HTTP client

Create `src/services/api/` (new) alongside the existing `src/services/admin/` mocks. **Do not delete the mocks yet** — the migration is incremental (§13).

### 3.1 Structure

```
src/services/api/
  client.ts          // fetch wrapper, base URL, token injection, error mapping
  errors.ts          // ApiError class, code → message helper
  endpoints/
    auth.ts          // /auth/* + /me/change-password
    me.ts            // GET/PATCH /me, /me/enrollments, /me/notifications, /me/progress/*
    courses.ts       // /courses, /semesters, /subjects, /lessons, /attachments
    enrollments.ts   // student + admin enrollment endpoints
    registrations.ts // /admin/registrations/*
    users.ts         // /users/* (admin)
    superAdmin.ts    // /super-admin/*
    auditLog.ts      // /audit-log
  index.ts           // single import surface: `import { api } from '@services/api'`
```

Add a path alias: `@services/api/*` → `src/services/api/*` (update both `tsconfig.json` paths and `babel.config.js` module-resolver — see CLAUDE.md §"Path aliases").

### 3.2 `client.ts` contract

```ts
// Pseudocode — actual impl per team style
async function request<T>(opts: {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;                       // e.g. '/courses/abc'
  query?: Record<string, string | number | undefined>;
  body?: unknown;                     // JSON-stringified unless `multipart` is true
  multipart?: FormData;               // for /subjects/:id/attachments
  auth?: boolean;                     // default true; set false for public endpoints
  signal?: AbortSignal;
}): Promise<T>
```

Responsibilities:
- Build URL from `apiBaseUrl + path + ?query`.
- Inject `Authorization: Bearer ${await user.getIdToken()}` when `auth !== false`.
- Generate `X-Request-Id` (UUID v4) and attach it. Echo it on errors for support.
- Set `Content-Type: application/json` unless `multipart`.
- On non-2xx: parse the standard error envelope `{ error: { code, message, details? }, requestId }` and throw `new ApiError({ status, code, message, details, requestId })`.
- On `401 INVALID_TOKEN`: one retry with forced token refresh (§2.2).
- On `429`: respect `Retry-After` header (single retry only — let upstream surface the error after that).

### 3.3 `ApiError` shape

```ts
class ApiError extends Error {
  constructor(public readonly info: {
    status: number;
    code: string;          // e.g. 'COURSE_NOT_FOUND' — from API §18
    message: string;
    details?: Record<string, string[]>;
    requestId: string;
  }) { super(info.message); }
}
```

UI screens should switch on `info.code` for field-level error mapping (see §12).

---

## 4. Type mapping (canonical alignment table)

The frontend's existing domain types in `src/types/*.ts` will need either to be reshaped to match the API, or to remain as-is with an adapter layer at the API boundary. **Recommendation: reshape the types** — adapters double the model count and cause subtle bugs around derived fields (`User.name`, `Course.progress`, etc.).

### 4.1 `User` — `src/types/user.ts`

| Frontend (today) | API (`§17 User`) | Action |
|---|---|---|
| `id: string` | `uid: string` | Rename field to `uid` everywhere. Affects `mkUser` helper, `StudentDetail` route param, `AdminDetail` route param. |
| `firstName` / `lastName` | same | No change. |
| `name: string` (derived) | — | Keep as a client-side derived field. Continue to populate via `mkUser`. |
| `email` | same | No change. |
| `role: 'super_admin' \| 'admin' \| 'learner'` | `role: 'student' \| 'admin' \| 'super_admin'` + `roles: string[]` | **Rename `'learner' → 'student'` repo-wide.** Add `roles: string[]` field for dual-role admins (§7.4). |
| `status: 'active' \| 'suspended' \| 'pending' \| 'rejected'` | `'approved' \| 'suspended' \| 'pending_approval' \| 'rejected'` | Rename `'active' → 'approved'`, `'pending' → 'pending_approval'`. Update `signIn` reason mapping (§2.4). |
| `mustChangePassword: boolean` | — | See §2.5; pending decision. |
| `createdAt` | same | No change. |
| `lastLoginAt: string \| null` | — | **Not in API.** Either drop the UI element ("Last seen") or ask backend to expose. |
| `joined: string` ("Joined March 2025") | — | Format on the client from `createdAt`. Stop persisting. |
| `city: string` | — | **Not in API.** Drop, or extend `PATCH /me` body server-side. Currently used on `Profile`, `EditProfile`. |
| `stats: UserStats` (enrolled/completed/hours/streak) | — | **Not in API.** Compute on the client from `GET /me/enrollments` + `GET /me/progress/courses/:id`. See §8.2. |
| `avatarUri: string \| null` | `profilePhotoUrl: string \| null` | Rename. Update `EditProfile`, `Profile`, `Tabbar`. |

### 4.2 `Course` and the lesson hierarchy

The frontend's `Course` (in `src/data/courses.ts` / `src/types/course.ts`) is **flat with one `syllabus` array of `SyllabusSection { id, title, lessons[] }`**. The API uses a **four-level hierarchy**: `Course → Semester → Subject → Lesson`.

The cleanest mapping:

| Frontend concept | API concept |
|---|---|
| `Course` (catalog card / detail page) | `Course` |
| `SyllabusSection` | `Semester` |
| `Lesson` (with `title`, `time`, `status`) | `Subject` (the unit of progress tracking + the YouTube video) |
| (no equivalent) | `Lesson` (individual video within a Subject; can be Vimeo/YouTube/etc.) |

**This is the single biggest data model decision in the migration.** Two paths:

- **A. Adopt the API hierarchy in the frontend.** Refactor `Course.syllabus` to `Course.semesters[].subjects[].lessons[]`. `CourseDetail` and `LessonPlayer` screens get a 4-level expandable tree. **Pros:** progress tracking aligns 1:1 with backend (`POST /progress/subjects/:id/complete`). **Cons:** redo a lot of UI. **(Recommended.)**
- B. Flatten on the client. Treat each Subject as the unit shown in the syllabus, drop the Lesson layer in the UI. Risk: backend may add multi-lesson Subjects later; UI won't show them.

GAP fields lost in the current flat model:
- `kind: 'math' | 'sci' | ...` — no API field. Derive from `tags` if added, else drop and use only `coverImageUrl`.
- `instructor`, `rating`, `students`, `time` — none in API. Recommend extending the API (`Course.instructorName`, etc.) before launch. Treat as placeholders meanwhile.
- `progress: number` — populate from `GET /me/progress/courses/:courseId.completionPercent`.
- `tag`, `emblem`, `short` — purely presentational; keep client-derived.

### 4.3 `AdminCourse` (`src/types/enrollment.ts`)

Replace entirely with the API's `Course`. The frontend's `AdminCourse.youtubeUrl` does not map: YouTube IDs live at the Subject level, not the Course level. `enrolledCount` is not in the API response; derive from `GET /admin/enrollments?courseId=...&status=approved` or ask backend to add `enrollmentCount` to `Course`.

### 4.4 `Enrollment` and `EnrollmentRequest`

Frontend `EnrollmentRequest` already aligns well with API `Enrollment` and `Admin GET /admin/enrollments` row shape. Minor renames:

| Frontend | API |
|---|---|
| `status: 'pending' \| 'approved' \| 'rejected'` | `state: 'pending' \| 'approved' \| 'rejected' \| 'withdrawn'` | rename `status → state`; add `'withdrawn'` |
| `learnerId` / `learnerName` / `learnerEmail` | `studentUid` / `studentName` / `studentEmail` |
| `requestedAt` | `submittedAt` (admin list) / `createdAt` (own list) |
| `decidedAt` | `approvedAt` ∨ `rejectedAt` (pick whichever is set) |
| `decidedBy` | (not in API response — would need to come from audit log) |

### 4.5 `Notification` (`src/types/notification.ts`)

| Frontend | API | Action |
|---|---|---|
| `ico: string` | — | Derive on client from `category`. |
| `tone: 'success' \| 'info' \| 'warning'` | — | Derive on client from `category` (e.g. `enrollment_approved → success`, `enrollment_rejected → warning`). |
| `when: string` ("2h ago") | `createdAt` (ISO) | Format on client. |
| `read: boolean` | `readAt: string \| null` | `read = readAt != null`. |
| `title`, `body` | same | No change. |
| (none) | `category`, `payload` | Add. `payload` carries `courseId` / `enrollmentId` for deep-link tap-through. |

### 4.6 `Certificate`

**No API endpoints exist for certificates** (mentioned in current `Certificates` screen / `src/data/certificates.ts`). Either remove the screen for v1 or push backend to add. Track as a known gap.

---

## 5. Screen → endpoint map (the integration contract)

The columns below tie each existing screen to the endpoints it must call, and to the React Query key shape (if adopted).

### 5.1 Auth stack

| Screen | Action | Endpoint(s) |
|---|---|---|
| `Onboarding` | — | None. Static. |
| `SignIn` | Sign in | Firebase SDK → `GET /me`; on failure: `POST /auth/track-failure` |
| `SignIn` | "Forgot password" | `POST /auth/password-reset` |
| `Register` | Submit registration | `POST /auth/register` |
| `Register` | Password live validation | Client-side `@utils/passwordPolicy` only (keep — same rules as backend) |

### 5.2 Learner (`AppStack` — role `student`)

| Screen | Action | Endpoint(s) | Query key |
|---|---|---|---|
| `Home` | Hero + "Continue learning" | `GET /me/enrollments?status=approved` + `GET /me/progress/courses/:courseId` for each | `['me','enrollments','approved']` |
| `Catalog` | Browse | `GET /courses?limit=20` | `['courses', { state: 'published' }]` |
| `Search` | Search | `GET /courses?limit=20` + client-side filter (no `q=` param documented — request from backend if needed) | `['courses','search', q]` |
| `MyCourses` | Tab list | `GET /me/enrollments` | `['me','enrollments']` |
| `CourseDetail` | Detail + syllabus | `GET /courses/:id` (returns full semester/subject tree) | `['course', id]` |
| `CourseDetail` "Enroll" | Submit enroll | `POST /courses/:id/enroll` | invalidates `['me','enrollments']` |
| `CourseDetail` "Withdraw" | Withdraw pending | `POST /enrollments/:id/withdraw` | invalidates `['me','enrollments']` |
| `LessonPlayer` | Open subject | `POST /progress/subjects/:id/access` on mount | invalidates `['me','progress','courses', courseId]` |
| `LessonPlayer` | Mark complete (auto at 90% or manual) | `POST /progress/subjects/:id/complete` | invalidates same |
| `LessonPlayer` | Download attachment | `GET /attachments/:id/download-url` → open URL via `Linking.openURL` | — |
| `Notifications` | List | `GET /me/notifications?limit=20` | `['me','notifications']` |
| `Notifications` | Mark one | `POST /me/notifications/:id/read` | invalidates `['me','notifications']` |
| `Notifications` | Mark all | `POST /me/notifications/read-all` | invalidates `['me','notifications']` |
| `Profile` | View | `GET /me` (already loaded at sign-in; refetch on tab focus) | `['me']` |
| `EditProfile` | Save | `PATCH /me` | invalidates `['me']` |
| `EditProfile` | Change avatar | (See §11 — needs design: API only accepts a URL, not a binary) |
| `ChangePassword` (learner-facing) | Submit | `POST /me/change-password` | — |
| `Certificates` | List | **No API yet — feature-flag off or remove** | — |
| `Settings` | Logout | `POST /auth/logout` then Firebase `signOut` | clears all caches |

### 5.3 Admin (`AdminStack` — role `admin`)

| Screen | Action | Endpoint(s) |
|---|---|---|
| `Dashboard` | Counts | Compose from `GET /admin/registrations?status=pending`, `GET /admin/enrollments?status=pending`, `GET /courses?state=published`, `GET /users?status=approved` (use `total` from each response) |
| `PendingRegistrations` | List | `GET /admin/registrations?status=pending` |
| `PendingRegistrations` | Approve one | `POST /admin/registrations/:id/approve` |
| `PendingRegistrations` | Approve many | `POST /admin/registrations/bulk-approve { ids[] }` |
| `PendingRegistrations` | Reject | `POST /admin/registrations/:id/reject { reason? }` |
| `EnrollmentRequests` | List | `GET /admin/enrollments?status=pending` |
| `EnrollmentRequests` | Approve | `POST /admin/enrollments/:id/approve` |
| `EnrollmentRequests` | Reject | `POST /admin/enrollments/:id/reject { reason? }` |
| `StudentsList` | List | `GET /users?role=student` |
| `StudentDetail` | Profile | `GET /users/:uid` |
| `StudentDetail` | Suspend / Reactivate | `POST /users/:uid/suspend` · `POST /users/:uid/reactivate` |
| `CoursesList` | All courses | `GET /courses?state=all` (admin sees draft/archived too) |
| `CourseEditor` | Create | `POST /courses` → returns draft |
| `CourseEditor` | Update meta | `PATCH /courses/:id` |
| `CourseEditor` | Add semester | `POST /courses/:id/semesters` |
| `CourseEditor` | Update semester | `PATCH /semesters/:id` |
| `CourseEditor` | Delete semester | `DELETE /semesters/:id` |
| `CourseEditor` | Add subject | `POST /semesters/:id/subjects { youtubeVideoId? }` |
| `CourseEditor` | Update / delete subject | `PATCH /subjects/:id` · `DELETE /subjects/:id` |
| `CourseEditor` | Lessons within subject | `GET /subjects/:id/lessons` · `POST` · `PATCH /lessons/:id` · `DELETE /lessons/:id` |
| `CourseEditor` | Attach file | `POST /subjects/:id/attachments` (multipart — §11) |
| `CourseEditor` | Remove attachment | `DELETE /attachments/:id` |
| `CourseEditor` | Publish | `POST /courses/:id/publish` (handle `EMPTY_SEMESTER`) |
| `CourseEditor` | Unpublish / Archive | `POST /courses/:id/unpublish` · `POST /courses/:id/archive` |
| `CourseEditor` | Delete course | `DELETE /courses/:id` |
| `CoursePreview` | Read-only render | `GET /courses/:id` |

### 5.4 Super Admin (`SuperAdminStack` — role `super_admin`)

Inherits everything in §5.3 plus:

| Screen | Action | Endpoint |
|---|---|---|
| `AdminList` | List | `GET /super-admin/admins` |
| `CreateAdmin` | Create | `POST /super-admin/admins` |
| `AdminDetail` | View | `GET /super-admin/admins/:uid` |
| `AdminDetail` | Suspend / Reactivate | `POST /super-admin/admins/:uid/suspend` · `POST /super-admin/admins/:uid/reactivate` |
| `AdminDetail` | Delete | `DELETE /super-admin/admins/:uid` |
| `AdminDetail` | Promote student | `POST /super-admin/users/:uid/make-admin` |
| `AuditLog` | Query | `GET /audit-log?actorUid=&action=&category=&from=&to=` (paginated) |

---

## 6. State management strategy

### 6.1 `authContext` — keep the surface, swap the implementation

`useAuth()` already exposes `signIn`, `signOut`, `changePassword`, `registerLearner`, `sendPasswordResetEmail`, `updateProfile`, `refresh`. Implementations move from `@services/admin` mock calls to `@services/api` HTTP calls. **The public signature does not change** — screens consuming `useAuth()` should not need to be touched for sign-in flows.

Reasons for the calling screens to change:
- `User` field renames (`id → uid`, `avatarUri → profilePhotoUrl`, `learner → student`) ripple anywhere those fields are referenced.
- `registerLearner` should probably be renamed `registerStudent` — but this is a cosmetic refactor that can land separately.

### 6.2 Server state — React Query

Recommended pattern, applied to a representative case:

```ts
// hooks/useCourses.ts
export const useCoursesList = (state?: AdminCourseState) =>
  useInfiniteQuery({
    queryKey: ['courses', { state }],
    queryFn:  ({ pageParam }) => api.courses.list({ cursor: pageParam, state }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

export const usePublishCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.courses.publish,
    onSuccess: (course) => {
      qc.setQueryData(['course', course.id], course);
      qc.invalidateQueries({ queryKey: ['courses'] });
    },
  });
};
```

### 6.3 No global store yet

`src/store/index.ts` remains empty. Don't introduce Redux/Zustand unless server-state-via-React-Query proves insufficient.

---

## 7. Role and permission model

### 7.1 Frontend rename: `learner` → `student`

Files affected (search-and-replace candidates):
- `src/types/user.ts` — the literal type.
- `src/services/admin/adminService.ts` — `mkUser` callers + role guards.
- `src/navigation/RootNavigator.tsx` — the `currentUser.role === 'learner'` branch.
- All call-sites of `useAuth().registerLearner` — consider renaming to `registerStudent`.
- Any seed data that hard-codes `role: 'learner'`.

### 7.2 Status enum migration

```diff
- type UserStatus = 'active' | 'suspended' | 'pending' | 'rejected';
+ type UserStatus = 'approved' | 'suspended' | 'pending_approval' | 'rejected';
```

Anywhere the UI displays a friendly label, centralize the mapping in `@utils/userStatusLabel.ts`:

```ts
const LABELS: Record<UserStatus, string> = {
  approved:         'Active',
  pending_approval: 'Pending approval',
  rejected:         'Rejected',
  suspended:        'Suspended',
};
```

### 7.3 Role gating in the router

`RootNavigator` currently does an `if/else if` chain on `role`. With dual-role users (§7.4), branch on **roles array membership** instead:

```ts
if (!currentUser) return <AuthStack />;
if (currentUser.mustChangePassword) return <ChangePasswordScreen />;
if (currentUser.roles.includes('super_admin')) return <SuperAdminStack />;
if (currentUser.roles.includes('admin')) return <AdminStack />;
return <AppStack />; // student
```

### 7.4 Dual-role admins (promoted students)

A student promoted via `POST /super-admin/users/:uid/make-admin` carries `roles: ['student', 'admin']`. The router shows them `AdminStack` (above), but they retain student capabilities — they can still hit `POST /courses/:id/enroll`. UI implication: provide a **"View as student"** toggle in `AdminStack`'s drawer/profile that swaps the active stack at the navigator level (or routes to a `student-mode` namespace).

This was implicitly out of scope in the mock-only design. Plan for it now to avoid a rewrite later.

---

## 8. Specific feature wiring

### 8.1 Forced first-login password change

See §2.5 — pending decision. Once resolved, the existing `ChangePasswordScreen` calls `POST /me/change-password { currentPassword, newPassword }`. The `currentPassword` field is required by the API; if the admin-issued temp password is shown to the user (and they paste it in), that satisfies the requirement. If not, ask backend to expose `POST /me/change-password-forced { newPassword }` that skips current-password verification when `mustChangePassword` is true.

### 8.2 Learner stats (the `UserStats` object)

These four fields currently live on the seed `User` and drive the Profile screen tiles:

| Frontend field | Replacement |
|---|---|
| `enrolled` | `GET /me/enrollments` → count items with `state === 'approved'` |
| `completed` | Count enrollments where `GET /me/progress/courses/:courseId` returns `completionPercent === 100` |
| `hours` | **No backend data.** Either compute from subject-count × heuristic, or ask backend to expose. |
| `streak` | **No backend data.** Drop or compute client-side from `progress.lastAccessedAt` history (backend would need to return it). |

Treat `hours` and `streak` as known gaps; show "—" until backend supports them.

### 8.3 "Continue Learning" resume

API exposes `GET /me/progress/courses/:courseId.lastAccessedSubjectId`. Use this in `Home`:
1. Fetch `GET /me/enrollments?status=approved`.
2. For the most recently `updatedAt` enrollment, fetch `GET /me/progress/courses/:courseId`.
3. Deep-link to `LessonPlayer` with `subjectId: lastAccessedSubjectId`.

### 8.4 YouTube embed

The existing `YouTubeEmbed` component already accepts a video ID. API gives you the raw ID (`Subject.youtubeVideoId`) — pass it through unchanged. `@utils/youtube.parseYouTubeId` is still useful for `Lesson.url` (the freer-format URL field), so keep the parser.

### 8.5 Audit log

Frontend has `AuditAction`, `AuditEvent`, `AuditFilter` types in `src/types/audit.ts`. The API's `AuditLogEntry` differs:

| Frontend `AuditEvent` (presumed) | API |
|---|---|
| (likely flat actor fields) | `actor: { uid, email }` (nullable) |
| (frontend `at`/`createdAt`) | `when` |
| (no equivalent) | `category`, `targetType`, `targetId`, `requestId`, `ip` |

Read `src/types/audit.ts` before refactoring; align fields with the API verbatim. `payload` is **not exposed** by the API — do not display.

---

## 9. Notifications

### 9.1 In-app notifications (already covered in §5)

Polling cadence: refetch `GET /me/notifications` on tab focus + every 60 s while the `Notifications` tab is visible. A websocket/SSE channel is not documented in v1.1 — assume polling.

### 9.2 Push notifications (out of scope for v1 client integration)

The API mentions push for enrollment approvals but does not expose a `POST /me/push-tokens` endpoint. Ignore until the backend ships an FCM-token endpoint.

---

## 10. Error UX — code-to-copy mapping

Centralize in `@utils/apiErrorMessages.ts`. Catch `ApiError` in mutations; switch on `info.code`:

| API code | UI surface | Suggested copy |
|---|---|---|
| `VALIDATION_ERROR` | Inline field errors | Use `info.details[fieldName][0]` per field |
| `EMAIL_EXISTS` | `Register` form | "This email is already registered. Try signing in." |
| `COURSE_TITLE_EXISTS` | `CourseEditor` title field | "A course with this title already exists." |
| `INVALID_YOUTUBE_ID` | Subject editor | "Paste an 11-character YouTube video ID, not a full URL." |
| `FILE_TOO_LARGE` / `UNSUPPORTED_MEDIA_TYPE` | Attachment uploader | "Files must be PDF, DOC, or DOCX under 25 MB." |
| `ENROLLMENT_PENDING` / `ALREADY_ENROLLED` | `CourseDetail` enroll CTA | Disable button + show the existing state instead of erroring |
| `COOLOFF_ACTIVE` | `CourseDetail` enroll CTA | "You can resubmit 24 hours after your last request." |
| `EMPTY_SEMESTER` | `CourseEditor` publish CTA | "Every semester needs at least one subject before publishing." |
| `INVALID_STATE` | Any state transition | Refetch the resource — the local copy is stale. |
| `ENROLLMENT_REQUIRED` | `LessonPlayer` / attachment download | "Enroll in this course to access the materials." |
| `RATE_LIMIT_EXCEEDED` | Global toast | "Too many requests. Try again in a moment." (read `Retry-After`) |
| `MISSING_TOKEN` / `INVALID_TOKEN` | (handled by client retry; on second failure → sign out) | "Session expired. Please sign in again." |
| `FORBIDDEN` | Per-screen toast | "You don't have permission to do that." |
| Default (anything unmapped) | Global toast | Generic + include `requestId` in a small monospace footer for support |

---

## 11. File uploads (attachments)

The only multipart endpoint is `POST /subjects/:id/attachments`.

Flow:
1. `expo-document-picker` → user picks a file. `result.assets[0]` gives `{ uri, name, mimeType, size }`.
2. Validate client-side: `mimeType ∈ { application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document }`, `size <= 25 * 1024 * 1024`. Bail with the same copy as §10 to save a round-trip.
3. Build `FormData`:
   ```ts
   const form = new FormData();
   form.append('file', {
     uri:  asset.uri,
     name: asset.name,
     type: asset.mimeType,
   } as any);  // RN typing quirk
   ```
4. `api.attachments.upload(subjectId, form)` — the HTTP client sets `Content-Type` to `multipart/form-data; boundary=...` automatically when given a `FormData` body and **no** explicit `Content-Type` header.
5. On success, store the returned attachment `id` in the parent subject's `attachmentIds[]` via `PATCH /subjects/:id`.

**Profile photo upload (`PATCH /me { profilePhotoUrl }`):** The API accepts only an HTTPS URL, not a binary. **Decision required** — either:
- A. Backend adds `POST /me/profile-photo` returning a URL.
- B. Frontend uploads directly to a Cloud Storage signed-URL endpoint (not in v1.1).
- C. Drop in-app avatar upload for now; keep the avatar URL editable as a text field for admins seeding test users.

---

## 12. Pagination

Every list endpoint uses cursor-based pagination: `?limit=20&cursor=<opaque>`, response `{ items, nextCursor, total? }`.

Use `useInfiniteQuery`:

```ts
useInfiniteQuery({
  queryKey: ['admin','enrollments', { status: 'pending' }],
  queryFn:  ({ pageParam }) => api.adminEnrollments.list({ status: 'pending', cursor: pageParam }),
  initialPageParam: undefined,
  getNextPageParam: (last) => last.nextCursor ?? undefined,
});
```

`FlatList` `onEndReached` → `fetchNextPage()`. Cap `limit` at `100` (API max). Default to `20`.

---

## 13. Migration plan (incremental, mocks → API)

Run the mocks and the real client side by side during migration so you can flip one feature at a time. The simplest seam:

**Step 0 — Foundation (no UI change).**
- Add Firebase SDK, env config, `@services/api/` skeleton, `ApiError`, the React Query provider, and the global error mapper. None of this is consumed by screens yet.

**Step 1 — Authentication.**
- Re-wire `authContext` methods one by one (`signIn`, `signOut`, `registerLearner`, `sendPasswordResetEmail`, `changePassword`, `updateProfile`) to call `@services/api` instead of `@services/admin`. The mock store becomes dead code for these paths.
- Rename `learner → student`, status enum, `id → uid`, `avatarUri → profilePhotoUrl`. Run `npm run typecheck` until clean.

**Step 2 — Read-only learner flows.**
- Wire `Catalog`, `CourseDetail`, `Home`, `MyCourses`, `Notifications`, `Profile` to the API. Still no mutations.
- Resolve the `Course → Semester → Subject → Lesson` model refactor here (§4.2). This is the biggest single PR.

**Step 3 — Learner mutations.**
- Enrollment requests, withdrawals, progress marking, notification read-marking, profile edits.

**Step 4 — Admin queue flows.**
- `PendingRegistrations`, `EnrollmentRequests`, `StudentsList/Detail`. Lowest-risk admin scope.

**Step 5 — Admin authoring flows.**
- `CoursesList`, `CourseEditor` (the hardest screen — nested mutations + multipart upload + publish preconditions).

**Step 6 — Super Admin.**
- `AdminList`, `CreateAdmin`, `AdminDetail` (including promote-to-admin), `AuditLog`.

**Step 7 — Cleanup.**
- Delete `src/services/admin/*`. Delete `src/data/*` mock collections (any remaining unused ones). Remove the `seedUsers` accounts from CLAUDE.md.

Each step is independently shippable behind no flag because the file-level seam (`authContext` + `@services/api/...`) doesn't require a runtime feature toggle.

---

## 14. Open questions for the backend team

Capture these before integration starts; pin to the SPEC in PRs as decisions land.

1. **`mustChangePassword`** — add to the `User` model, or drop the forced-first-login flow? (§2.5)
2. **Course metadata gaps** — `instructorName`, `ratingAverage`, `studentCount`, `tags/kind` for catalog cards. Will these be on `Course`, or computed from elsewhere?
3. **Course search** — is there a `q=` parameter on `GET /courses`, or should the client fan-out + filter locally?
4. **Learner stats** — `hours`, `streak` (§8.2). Add to `GET /me`? Or expose a `/me/stats` aggregate?
5. **Profile photo upload** — endpoint for binary upload, or a signed-URL upload flow? (§11)
6. **Certificates** — any plan to ship endpoints? (§4.6)
7. **City / location field on User** — keep in profile or drop? (§4.1)
8. **`enrollmentCount` on `Course`** — needed for the admin course list cards. Add to API or compute on client?
9. **Push tokens** — is FCM-token registration in v1.1 scope?
10. **Promoted-admin UX** — recommended pattern for the "view as student" mode switch when `roles` includes both. (§7.4)

---

## 15. Acceptance checklist (per feature)

A feature is "API-integrated" only when all of the following hold:

- [ ] Mock service call replaced with `api.<group>.<method>(...)`.
- [ ] All applicable error codes from §10 produce useful UI states (not generic toasts).
- [ ] Loading and empty states render (no infinite spinners; no white screens).
- [ ] Pagination works (where applicable): scrolling triggers `fetchNextPage`; `total` displayed if returned.
- [ ] Mutations invalidate the right query keys (no stale UI after enroll/approve/etc.).
- [ ] Network failure mode tested with airplane mode — request retries or fails gracefully.
- [ ] `npm run typecheck` is clean.
- [ ] If the feature was in the seed mock data, the mock entries for it are removed.
