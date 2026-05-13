# Sprint 2 — Authentication & Type Migration

**Goal:** Real Firebase sign-in produces a `User` in the API shape, and the entire repo compiles against the new type. Everything downstream stays on mocks but is ready to be flipped.
**Phase in plan.md:** Phase 1
**Estimated effort:** 1 week (1 engineer)
**Status:** 🟡 Code-complete — 2026-05-13. Type renames repo-wide (no `User.id` / `avatarUri` / `'learner'` / `'active'` remain), all 6 `SignInResult.reason` paths mapped in `authContext.tsx` and rendered in `SignInScreen.REJECTION_MESSAGES`, `@services/api/endpoints/{auth,me}.ts` shipped. Live endpoint contracts verified against `https://cms.api.bethelnet.au/api/v1`: `POST /auth/password-reset` 2xx, `POST /auth/track-failure` returns `{locked, attempts}`, `GET /me` 401-gates unauth'd. **Pending live verification:** end-to-end sign-in flow, lockout after 10 failed attempts, `/me` payload shape, logout revocation, forgot-password email delivery, voluntary password change — all blocked until a Firebase test user is created in project `e-learning-f4209` *and* the same UID exists in the backend's users table. **Contract mismatch:** backend's `track-failure` returns field `attempts`, client type at `endpoints/auth.ts:5` declares `attemptsRemaining?` — only `locked` is consumed today, so non-breaking, but the type should be renamed.

---

## Sprint goal

By the end: a user can register, get approved by a mock admin, sign in via Firebase, fetch `/me`, change password, edit profile, and sign out — **all against the real API**. The rest of the app still reads/writes mocks but is rewritten to consume the API-shaped `User`.

This is the riskiest sprint after Sprint 3, because the type rename touches ~25 files. Sequence is critical: rename first, then wire auth.

---

## Scope (in)

- Repo-wide type renames driven by SPEC §4.1:
  - `User.id` → `User.uid`
  - `User.avatarUri` → `User.profilePhotoUrl`
  - `UserRole` literal `'learner'` → `'student'`
  - `UserStatus` literals `'active' → 'approved'`, `'pending' → 'pending_approval'`
- Add `User.roles: string[]` and gate `RootNavigator` on `roles.includes(...)`.
- `@utils/userStatusLabel.ts` for friendly status strings.
- `@services/api/endpoints/auth.ts` + `me.ts`.
- `authContext` swap: `signIn`, `signOut`, `registerLearner` (consider rename → `registerStudent`), `sendPasswordResetEmail`, `changePassword`, `updateProfile` → real API.
- Sign-in error mapping per SPEC §2.4 (preserve existing `SignInResult.reason` union).
- `mustChangePassword` handling per the decision in `plan.md` §9.

## Out of scope (deferred)

- Anything in `AppStack` beyond `Settings` and the auth screens themselves. (Sprint 3+.)
- Admin/SuperAdmin queue rewiring. (Sprint 6+.)
- Dual-role "view as student" toggle. (Sprint 8.)

---

## Dependencies

- Sprint 1 complete: API client, Firebase SDK, env vars all working.
- `plan.md` §9 row 1 (`mustChangePassword`) decided.
- Staging has at least one pre-approved test account per role.

---

## PR breakdown

| # | PR | Size | Notes |
|---|---|:--:|---|
| 2.1 | Type renames repo-wide (use Rename Symbol, not find/replace) | M–L | Touches ~25 files. Gate: `npm run typecheck` clean. Land as **one PR** to avoid a half-renamed repo. |
| 2.2 | `roles: string[]` field + `RootNavigator` branches on array membership | S | `src/types/user.ts`, `src/navigation/RootNavigator.tsx`. Backfill mocks. |
| 2.3 | `@utils/userStatusLabel.ts` + replace inline status strings | S | Profile, Students*, Admins* screens |
| 2.4 | `@services/api/endpoints/auth.ts` (`register`, `passwordReset`, `trackFailure`, `logout`) + `me.ts` (`get`, `patch`, `changePassword`) | M | New files + unit tests with `msw` |
| 2.5 | Rewire `authContext.signIn` → Firebase SDK → `GET /me` → `track-failure` on failure | M | Keep `SignInResult` union exactly. Test all 6 `reason` paths. |
| 2.6 | Rewire `authContext.signOut`, `registerLearner`, `sendPasswordResetEmail`, `changePassword`, `updateProfile` | M | One commit per method, single PR. |
| 2.7 | Update auth-stack screens (`SignIn`, `Register`, `Onboarding`, learner `ChangePassword`, `Settings` logout) for API error codes per SPEC §10 | S | Inline `details` field rendering for `VALIDATION_ERROR`. |
| 2.8 | `mustChangePassword` implementation per `plan.md` §9 row 1 decision | S–M | Either consume a server flag, or remove the forced-change branch in `RootNavigator`. |

---

## Acceptance criteria

- [ ] `npm run typecheck` clean. No `id` references remain on `User` outside of git history.
- [ ] All 6 sign-in reasons (`not_found`, `bad_password`, `suspended`, `pending`, `rejected`, `locked`) produce the correct UI on `SignIn`.
- [ ] Hitting "Forgot password" sends the staging reset email.
- [ ] Registering a new account creates a `pending_approval` record visible in `PendingRegistrations` (still mock-rendered).
- [ ] After 10 wrong passwords within 15 min, the account is locked server-side and the UI surfaces it.
- [ ] After sign-in, the user object in `currentUser` has API field names (`uid`, `profilePhotoUrl`, `roles`, etc.).
- [ ] Logout revokes the refresh token (verify by attempting an authenticated call after — should fail with `401`).
- [ ] All mock data files still compile and seed correctly with the new type.

---

## Risks & mitigations

| # | Risk | Mitigation |
|---|---|---|
| 1 | Type rename misses a call site (especially in `data/*` seed files or `mkUser`) | Reviewer diffs every file in the PR. Run `npm run typecheck` *and* `npm start` and exercise every role's first screen. |
| 2 | `mustChangePassword` decision arrives mid-sprint | Implement option C (drop the screen) as the safest default; replace with server-flag wiring once decision lands. |
| 3 | Firebase SDK throws `auth/network-request-failed` on emulator | Common on Android emu without internet — document in the README so future devs aren't blocked. |
| 4 | Firebase error codes don't cleanly map to `SignInResult.reason` | Maintain a single `mapFirebaseError(error): SignInResult['reason']` table in `authContext.tsx`; tested exhaustively. |

---

## Demo plan

End-to-end demo against staging:
1. Register a new student → show pending state.
2. As a pre-approved admin (signed in separately on web/Postman), approve them via API.
3. New student signs in → see `Home` with mock data (Sprint 3 not done yet).
4. Trigger 10 failed sign-ins → demonstrate lockout.
5. Voluntary password change on the learner `ChangePassword` screen.

---

## Open decisions gating this sprint

- `plan.md` §9 row 1: `mustChangePassword` — **must be ✅ before PR 2.8 starts**.

---

## References

- `.claude/SPEC.md` §2 (Auth flow), §4.1 (`User` mapping), §7 (Role/permission), §10 (Error UX)
- `.claude/plan.md` §3 (Phase 1), §9 (decision tracker)
