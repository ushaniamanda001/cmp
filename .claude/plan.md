# plan.md — Backend Integration Execution Plan

**Project:** EduPath (repo `cmp`)
**Companion doc:** `.claude/SPEC.md` — the technical contract. This file is the **execution plan**: PR-sized steps, dependencies, risks, and acceptance gates to migrate the app from mock-only (`src/services/admin/*`) to the live CMP REST API.
**Last updated:** 2026-05-13

---

## 0. Snapshot of the starting line

What we have today (verified by inspecting the repo, not memory):

- **~10 k LOC** across `src/`. 31 screens, 23 components, 2 mock services, 4 mock data files.
- Role branching in `RootNavigator` is already in place for `super_admin / admin / learner`.
- `authContext` exposes all the lifecycle methods the API will need (`signIn`, `signOut`, `registerLearner`, `sendPasswordResetEmail`, `changePassword`, `updateProfile`, `refresh`). The surface stays — only the implementations swap.
- Mock services already throw `ConflictError`, write `AuditEvent`s, and enforce password policy. **The data model is the migration cost**, not the control flow.
- No tests beyond `__tests__/App.test.tsx`. No CI config visible. No lint config visible despite `npm run lint`.
- No `src/services/api/` yet, no Firebase SDK, no React Query, no env handling.

What we do *not* have and have to assume the backend team will deliver:
- A reachable staging URL with seeded test data (or a docker-compose for local dev).
- Firebase project + console access for the dev to register an OAuth client.
- Resolution of the 10 open questions in SPEC §14 — track them on a single page (§9 below).

---

## 1. Shape of the plan

Six phases. Each phase is one or more **PRs**, each independently shippable and independently reviewable. Time estimates are T-shirt sizes (S ≈ ½ day, M ≈ 1–2 days, L ≈ 3–5 days, XL ≈ 1+ week of focused work). They assume one engineer; parallelize where the dependency graph allows.

```
Phase 0  Pre-work + decisions          (no UI changes)
   ↓
Phase 1  Foundation                    (auth + http client + type renames)
   ↓
Phase 2  Learner read flows            (catalog, detail, home, my-courses)
   ↓
Phase 3  Learner write flows           (enroll, progress, profile, notifications)
   ↓
Phase 4  Admin flows                   (queues, students, courses, editor)
   ↓
Phase 5  Super Admin flows             (admin mgmt, audit log)
   ↓
Phase 6  Cleanup + polish              (delete mocks, harden errors, add tests)
```

Phases 4 and 5 can ship in either order. Everything else is strictly sequential.

---

## 2. Phase 0 — Pre-work (no UI changes)

**Goal:** unblock all later phases without touching screens. Run in parallel with backend team finalizing staging.

| # | PR | Size | Files touched |
|---|---|:--:|---|
| 0.1 | Add `.env` plumbing via `expo-constants` + typed accessor at `@constants/env.ts` | S | `app.config.ts`, `src/constants/env.ts`, `tsconfig.json`, `babel.config.js` |
| 0.2 | Install Firebase SDK (`@react-native-firebase/app` + `auth`) and verify a hello-world sign-in against staging | M | `package.json`, `app.config.ts`, ios/android config files |
| 0.3 | Install React Query, mount `QueryClientProvider` in `App.tsx` with sensible defaults (`staleTime: 30s`, `retry: 1`) | S | `App.tsx`, `package.json` |
| 0.4 | Add `@services/api/*` path alias (empty folder) + skeleton `client.ts`, `errors.ts`, `endpoints/index.ts` | S | `tsconfig.json`, `babel.config.js`, `src/services/api/*` |
| 0.5 | Implement `client.ts` + `ApiError` per SPEC §3.2 — covered by unit tests using `msw` or a fetch mock | M | `src/services/api/client.ts`, `errors.ts`, new `__tests__/api.client.test.ts` |
| 0.6 | Decide all SPEC §14 open questions; record outcomes in §9 of this file | S | `.claude/plan.md` |

**Exit criteria for Phase 0:**
- `npm start` still boots the existing mock app unchanged.
- A throwaway script (`npx ts-node scripts/smoke.ts` or a debug screen) can call `GET /healthz` and `POST /auth/register` against staging from the dev machine, asserting a real 2xx.
- §9 has a decision (✅ or ⏭️) for every open question — no question left unanswered.

**Risks:**
- Firebase SDK install on RN frequently breaks native builds. Budget extra time. Worst case fall back to the JS-only `firebase` package (lacks some platform features but unblocks dev).
- Staging URL slips. Mitigation: stand up a local backend in docker, or stub via `msw` until staging exists.

---

## 3. Phase 1 — Foundation (auth + types)

**Goal:** real Firebase sign-in produces the same `User` shape the rest of the app already expects, with API field names. From this point on the app is talking to the backend, but only for the auth surface.

| # | PR | Size | Notes |
|---|---|:--:|---|
| 1.1 | Type renames repo-wide: `learner → student`, `id → uid` (on `User`), `avatarUri → profilePhotoUrl`, status enum (`active→approved`, `pending→pending_approval`) | M | Touches ~25 files (every screen reading `currentUser.id`, every `mkUser` call, `RootNavigator`, seed data). Land as one PR; `npm run typecheck` is the gate. |
| 1.2 | Add `roles: string[]` to `User`; gate router on `roles.includes(...)` per SPEC §7.3 | S | `src/types/user.ts`, `src/navigation/RootNavigator.tsx` |
| 1.3 | Add `@utils/userStatusLabel.ts` and replace all inline status strings | S | Profile, Students*, Admins* screens |
| 1.4 | `@services/api/endpoints/auth.ts` — `register`, `passwordReset`, `trackFailure`, `logout`, `me.get`, `me.patch`, `me.changePassword` | M | New file + tests |
| 1.5 | Rewire `authContext.signIn` → Firebase SDK + `GET /me` + `track-failure` on errors (SPEC §2.1 + §2.4). **Keep the same `SignInResult` union.** | M | `src/navigation/authContext.tsx` only |
| 1.6 | Rewire `authContext.signOut`, `changePassword`, `registerLearner` (rename → `registerStudent`?), `sendPasswordResetEmail`, `updateProfile` | M | Same file |
| 1.7 | Update `Settings` logout button + `SignIn` / `Register` / `ChangePassword` screens for new error-code mapping per SPEC §10 | S | 3 screens |
| 1.8 | Resolve `mustChangePassword` per SPEC §2.5 decision in §9 | S–M | Depends on which option backend chose |

**Exit criteria for Phase 1:**
- A user can register, get approved by an admin in staging, sign in, change password, edit profile, and sign out — all hitting the real API.
- The rest of the app (catalog/courses/etc.) is still running on mocks but compiles cleanly with the new `User` shape.
- `__tests__/App.test.tsx` passes.

**Risks:**
- `id → uid` rename is invasive. Use VS Code "Rename Symbol" rather than find-replace to avoid accidentally renaming `Course.id` etc. Reviewer should diff every changed file.
- Dual-role users (SPEC §7.4) — defer the "view as student" toggle to a later PR; for Phase 1 it's acceptable to route them straight into `AdminStack`.

---

## 4. Phase 2 — Learner read flows

**Goal:** every learner screen that only *reads* data is wired to the API. Mutations stay on the mock.

| # | PR | Size | Notes |
|---|---|:--:|---|
| 2.1 | `@services/api/endpoints/courses.ts` (`list`, `get`) + `useCoursesList`, `useCourse` React Query hooks | S | |
| 2.2 | **`Course` model refactor** — adopt API hierarchy `Course → semesters[] → subjects[] → lessons[]` per SPEC §4.2 option A | **L** | `src/types/course.ts`, every screen rendering syllabus (`CourseDetail`, `CoursePreview`, `MyCourses`, `Home`), all data adapters |
| 2.3 | Rewire `Catalog` to `GET /courses` with infinite scroll | S | |
| 2.4 | Rewire `CourseDetail` to `GET /courses/:id` with the full tree | M | |
| 2.5 | Rewire `Search` (note: backend may not have `q=` — confirm in §9; if absent, ship a "Coming soon" empty state and fall back to client filter on a paged list) | M | |
| 2.6 | Rewire `Home` — "Continue Learning" pulls from `GET /me/enrollments?status=approved` + `GET /me/progress/courses/:courseId` (SPEC §8.3) | M | |
| 2.7 | Rewire `MyCourses` to `GET /me/enrollments` | S | |
| 2.8 | Rewire `Notifications` list (read-only) to `GET /me/notifications` | S | |
| 2.9 | Rewire `Profile` view to fresh `GET /me` on focus; mark `UserStats` `hours`/`streak` as "—" until backend supports | S | |

**Exit criteria for Phase 2:**
- Learner can sign in, browse catalog, open course detail, see syllabus, see notifications, see profile — entirely against the API.
- All actions still produce mock writes (enroll button still calls `@services/admin/...`).
- Loading + empty + error states render for every list.

**Critical risk — the model refactor (PR 2.2):**
- This is the riskiest PR in the entire migration. Mitigate by landing it behind no other PR (block 2.3–2.9 on it). Reviewer must walk through `CourseDetail` and `LessonPlayer` manually before approval.
- Snapshot the current `Course` JSON before changing the type — keep it as a fixture for the regression test.
- Have a fallback: if the refactor blows up, keep the flat shape and write a one-way adapter `apiCourse → frontendCourse` in `@services/api/adapters/course.ts`. This delays the cost but does not eliminate it.

---

## 5. Phase 3 — Learner write flows

| # | PR | Size | Notes |
|---|---|:--:|---|
| 3.1 | Enroll / withdraw mutations on `CourseDetail` | S | Handles `ENROLLMENT_PENDING`, `ALREADY_ENROLLED`, `COOLOFF_ACTIVE` per SPEC §10 |
| 3.2 | Progress tracking in `LessonPlayer` — `POST /progress/subjects/:id/access` on mount, `complete` at 90% playback or via "Mark complete" button (idempotent) | M | |
| 3.3 | Notifications: mark-one and mark-all-read | S | |
| 3.4 | `EditProfile` save → `PATCH /me`. Avatar upload: ship as URL-only field for now (per decision in §9) | S | |
| 3.5 | Learner-facing `ChangePassword` → `POST /me/change-password` | S | |
| 3.6 | Attachment download from `LessonPlayer` → `GET /attachments/:id/download-url` + `Linking.openURL` | S | Gate behind `ENROLLMENT_REQUIRED` error |

**Exit criteria for Phase 3:**
- A new student account can be registered (Phase 1), enroll in a course, watch a subject, mark complete, get a notification, mark it read, and see progress reflect on `Home`. **Whole learner journey end-to-end against the API.**

**Risks:**
- React Query cache invalidation bugs (stale enroll state, stale progress) — write one shared test that runs through the journey end-to-end (consider `@testing-library/react-native` + `msw`).
- Progress endpoint requires both `courseId` and `semesterId` in the body — `LessonPlayer` doesn't currently track which semester it's inside. Ensure the model refactor in 2.2 plumbs these through.

---

## 6. Phase 4 — Admin flows

Order within the phase: queues → student management → course authoring. Course authoring is the heaviest sub-task by far.

| # | PR | Size | Notes |
|---|---|:--:|---|
| 4.1 | `@services/api/endpoints/{registrations,enrollments,users}.ts` + hooks | M | |
| 4.2 | `AdminDashboard` counts from `?limit=1` queries reading `total` (no dedicated stats endpoint) | S | |
| 4.3 | `PendingRegistrations` — list, approve, reject, bulk-approve | M | Bulk endpoint returns partial success — UI must show per-row failures |
| 4.4 | `EnrollmentRequests` — list, approve, reject | M | |
| 4.5 | `StudentsList` + `StudentDetail` — list, view, suspend, reactivate | M | |
| 4.6 | `CoursesList` — admin sees all states (`?state=all`); filter chips | M | |
| 4.7 | **`CourseEditor` rebuild** — currently a flat form (title/description/single YouTube URL). API needs nested CRUD: course meta + add/edit/delete semester + same for subjects + same for lessons + attachment upload + publish/unpublish/archive/delete with `EMPTY_SEMESTER` precondition | **XL** | This is the heaviest single PR in the project. Split into 4.7a–4.7d if needed: (a) meta + semesters, (b) subjects, (c) lessons, (d) attachments + publish flow |
| 4.8 | `CoursePreview` — read from `GET /courses/:id` already done in Phase 2; just verify admin can see drafts | S | |
| 4.9 | Attachment upload via `expo-document-picker` + multipart `POST /subjects/:id/attachments` per SPEC §11 | M | |

**Exit criteria for Phase 4:**
- An admin can build a course from zero to published entirely through the UI against staging, including uploading a PDF attachment and confirming a learner sees it on `LessonPlayer`.

**Risks:**
- `CourseEditor` (4.7) is the second-most-risky PR. Insist on the 4-PR split if it doesn't fit in 3 days.
- Multipart upload on RN has historically been finicky with self-closing `Content-Type` — verify against the SPEC §11 recipe before claiming done.
- The 'reused-Admin-screens-in-SuperAdminStack' wrinkle (see CLAUDE.md) means anything we change here must keep working when a super-admin opens it. Smoke-test in both stacks.

---

## 7. Phase 5 — Super Admin flows

| # | PR | Size | Notes |
|---|---|:--:|---|
| 5.1 | `@services/api/endpoints/superAdmin.ts` + `auditLog.ts` | S | |
| 5.2 | `AdminList`, `CreateAdmin`, `AdminDetail` (suspend/reactivate/delete) | M | |
| 5.3 | Promote student → admin (`POST /super-admin/users/:uid/make-admin`); UI lives in `StudentDetail` for super-admin viewers | S | |
| 5.4 | `AuditLog` — full filter set (actor, action, category, target, date range) with cursor pagination | M | Frontend `AuditEvent` type needs to align with API per SPEC §8.5 |
| 5.5 | "View as student" mode switch for dual-role admins per SPEC §7.4 | M | Adds a context to swap active stack at runtime |

**Exit criteria for Phase 5:**
- A super-admin can create an admin, suspend them, see the audit entries for both events with correct actor/target IDs, promote a student to admin, and that student can immediately access `AdminStack` on next sign-in.

---

## 8. Phase 6 — Cleanup & hardening

| # | PR | Size | Notes |
|---|---|:--:|---|
| 6.1 | Delete `src/services/admin/*`, `src/data/{user,certificates,notifications}.ts` (`courses.ts` already replaced) | S | Make sure no imports remain — `npm run typecheck` is the gate |
| 6.2 | Delete dead code: `src/store/index.ts` placeholder, `Certificates` screen if SPEC §4.6 stays a gap | S | |
| 6.3 | Tighten error UX: every `ApiError` lands on the correct screen; `requestId` shown in a hidden long-press tooltip for support | M | |
| 6.4 | Add e2e smoke test (Detox or Maestro) for the happy-path learner journey | M | |
| 6.5 | Write or wire ESLint config (currently the `npm run lint` script has nothing to run) | S | |
| 6.6 | Update `CLAUDE.md` and `.claude/SPEC.md` to reflect post-migration state | S | |

**Exit criteria for Phase 6:**
- Zero references to `@services/admin/*` outside of git history.
- Lint passes on CI.
- E2E smoke test green on a fresh staging environment.

---

## 9. Open decisions tracker

Mirrors SPEC §14. Fill in as decisions land. **No PR in Phase 1+ should start until the items it depends on are ✅.**

| # | Question | Decided? | Decision | Blocks PR(s) |
|---|---|:-:|---|---|
| 1 | `mustChangePassword` on `User`? | ✅ | Resolved as **option C** (2026-05-13). Forced-change branch removed from `RootNavigator`; orphaned `SuperAdmin/ChangePasswordScreen` deleted. Field kept on `User` type as a no-op stub — adapter sets it false. | Sprint 2 PR 2.8 — closed |
| 2 | Course catalog metadata (instructor, rating, students) — on API or compute? | ⏭️ | Deferred — non-blocking. Sprint 3 ships placeholders ("—") for unmapped fields. | Sprint 3 PR 3.4 (display only) |
| 3 | `GET /courses?q=` for search? | ⏭️ | Deferred. Sprint 3 will ship server `q=` if available, else a clear "Refine query" empty state with client-side filter on the current page. | Sprint 3 PR 3.5 |
| 4 | Learner `hours`/`streak` source? | ⏭️ | Deferred. Sprint 4 renders "—" until backend exposes these. | Sprint 4 PR 4.5 (display only) |
| 5 | Profile photo binary upload? | ⏭️ | Deferred. Sprint 4 ships avatar as URL-only text field; binary upload waits on a `POST /me/profile-photo` endpoint. | Sprint 4 PR 4.6 |
| 6 | Certificates endpoints? | ⏭️ | Deferred. Sprint 8 will delete the `Certificates` screen unless an API lands first. | Sprint 8 PR 8.6 |
| 7 | `User.city` field on API? | ⏭️ | Deferred. Sprint 4 will drop the city field from `EditProfile` form unless backend adds it. | Sprint 4 PR 4.6 |
| 8 | `enrollmentCount` on `Course`? | ⏭️ | Deferred. Sprint 6 will compute from `GET /admin/enrollments?courseId=...&status=approved` (one extra request per row) or show "—" if perf-sensitive. | Sprint 6 PR 6.6 |
| 9 | FCM push tokens in v1? | ⏭️ | Deferred — confirmed out of scope per SPEC §9.2. No endpoint exists. | none (out of scope) |
| 10 | Dual-role "view as student" pattern | ⏭️ | Deferred. Sprint 8 spike will propose a context-based stack swap with `expo-secure-store` persistence. | Sprint 8 PR 8.5 |

**Status (as of Sprint 1 close, 2026-05-13):** all 10 decisions remain unresolved. The deferral is logged here as the project record so Sprint 2 onward can self-serve sensible defaults rather than block. Re-ping the backend team at the start of each sprint that owns one of the gated PRs.

---

## 10. Cross-cutting policies

### 10.1 Definition of Done (per PR)

Each PR must satisfy SPEC §15 plus:
- TypeScript: `npm run typecheck` clean.
- Manual: feature exercised on at least one of iOS sim / Android emu / web (note which).
- API consumption: no direct `fetch` calls in screens — everything via `@services/api`.
- Cache: any mutation that should affect a list invalidates that list's query key.

### 10.2 Branch / PR conventions

- One PR per row in the tables above unless flagged "split if needed."
- Branch names: `feat/api-<phase>.<step>-<slug>` (e.g. `feat/api-1.5-signin-firebase`).
- Each PR description links back to this file + SPEC.md anchors.

### 10.3 Demo cadence

After each phase exit, run a 10-min internal demo against staging. The goal is not formality — it's catching backend/frontend contract drift before the next phase compounds it.

### 10.4 Rollback strategy

The migration is incremental and feature-local: each phase only touches the screens it lists. If Phase N breaks staging, revert Phase N's PRs — the surface previously wired in Phase N-1 remains live. No feature flags required.

The one exception is the Phase 2 model refactor (PR 2.2). For that PR specifically, tag the pre-merge commit so we can `git revert` cleanly if needed.

---

## 11. Risk register (top 5)

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| 1 | Course model refactor (PR 2.2) is bigger than expected and blocks Phase 2 | High | High | Have the adapter fallback ready (§4 risk note); reserve a buffer week |
| 2 | Firebase RN native install issues | Medium | Medium | Time-box to 2 days; fall back to JS SDK |
| 3 | `mustChangePassword` decision goes against the frontend (option C) → existing forced flow needs removal | Medium | Low | The screen exists and works; flipping it off is trivial |
| 4 | API contract drift while frontend is building against it | Medium | High | Lock the backend to a tagged release per phase; re-sync on phase boundary |
| 5 | `CourseEditor` rebuild slips and pushes Phase 5 | Medium | Medium | Pre-split into 4.7a–d before starting |

---

## 12. What's NOT in this plan

To keep scope honest, calling these out explicitly:

- **Backend implementation.** This plan assumes the API is delivered by another team per the contract in SPEC.md.
- **Push notifications.** No FCM token endpoint in v1.1 — see SPEC §9.2.
- **Offline mode / token persistence.** Firebase SDK handles its own token cache; intentional decision not to persist learner state across sessions for v1.
- **Certificates.** Pending backend decision (SPEC §4.6).
- **Internationalization.** No copy keys exist yet; out of scope for the integration milestone.
- **Performance budgets.** Address after the migration lands if cold-start or list render becomes a complaint.

---

## 13. Quick links

- `.claude/SPEC.md` — API ↔ frontend contract (the *what*).
- `CLAUDE.md` — architecture orientation for Claude Code sessions.
- API doc — `c:\Users\ushan\Downloads\API_Document (1).md` (v1.1.0, 2026-05-11).
