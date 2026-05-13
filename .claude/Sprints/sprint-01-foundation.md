# Sprint 1 — Foundation & Tooling

**Goal:** Stand up the infrastructure (env config, Firebase SDK, React Query, API client skeleton) without changing a single user-facing screen.
**Phase in plan.md:** Phase 0
**Estimated effort:** 1 week (1 engineer)
**Status:** ✅ Done — 2026-05-13. Live smoke verified against `https://cms.api.bethelnet.au/api/v1` on 2026-05-13: `POST /auth/register` returns the SPEC error envelope (`{ error: { code, message, details }, requestId }`) and `ApiError` parses it cleanly; `__tests__/api.client.test.ts` 12/12 pass; typecheck clean. **Outstanding backend gap:** `GET /healthz` and `GET /readyz` return nginx 404 — not yet deployed by the backend team. Use `POST /auth/register` as the connectivity smoke until `/healthz` lands.

---

## Sprint goal

End the sprint with: a runnable app that boots **unchanged** for users, but where a developer can call `GET /healthz` and `POST /auth/register` against the staging backend from inside the codebase. No screens are rewired. This sprint exists so that Sprint 2 can move fast without waiting on plumbing.

---

## Scope (in)

- `.env` plumbing via `expo-constants` and a typed accessor at `@constants/env.ts`.
- Firebase SDK installed and verified (auth-only at this stage).
- React Query mounted at the root of the app.
- `@services/api/` folder skeleton with `client.ts`, `errors.ts`, and an empty `endpoints/` directory. Path alias registered in **both** `tsconfig.json` and `babel.config.js`.
- `ApiError` class + standard error-envelope parsing.
- A throwaway "smoke" entrypoint (debug screen or `scripts/smoke.ts`) that hits `/healthz` and prints the result.
- All 10 SPEC §14 open decisions captured in `plan.md` §9 with an outcome or explicit deferral.

## Out of scope (deferred)

- Any change to `authContext` — stays on the mock. (Sprint 2.)
- Any type rename. (Sprint 2.)
- React Query hooks for real endpoints. (Sprint 3+.)
- iOS/Android release builds. Dev mode only this sprint.

---

## Dependencies

- **Backend:** a reachable staging URL (`https://api-staging.yourdomain.com/api/v1`) with `/healthz` returning 200. If staging slips, fall back to a local docker-compose or `msw` mock that mimics the SPEC envelope.
- **Firebase:** project created, web/iOS/Android app registered, config values shared with the team via password manager (not committed).

---

## PR breakdown

| # | PR | Size | Files touched |
|---|---|:--:|---|
| 1.1 | `.env` + `@constants/env.ts` typed accessor | S | `app.config.ts`, `src/constants/env.ts`, `tsconfig.json`, `babel.config.js` |
| 1.2 | Install Firebase SDK + native config (`@react-native-firebase/app` + `auth`) | M | `package.json`, iOS `GoogleService-Info.plist`, Android `google-services.json`, `app.config.ts` plugin list |
| 1.3 | Mount `QueryClientProvider` in `App.tsx` (defaults: `staleTime: 30_000`, `retry: 1`) | S | `App.tsx`, `package.json` |
| 1.4 | Add `@services/api/*` alias + empty skeleton (`client.ts`, `errors.ts`, `endpoints/index.ts`) | S | `tsconfig.json`, `babel.config.js`, `src/services/api/*` |
| 1.5 | Implement `client.ts` (fetch wrapper, token injection stub, `X-Request-Id`, 401 retry-once, 429 backoff) + `ApiError` class | M | `src/services/api/client.ts`, `errors.ts`, new `__tests__/api.client.test.ts` |
| 1.6 | Smoke entry (debug-only `DevSmokeScreen` mounted behind a `__DEV__` route, or `scripts/smoke.ts`) — calls `/healthz` and one public endpoint | S | New file(s); no production wiring |
| 1.7 | Update `plan.md` §9 with answers/deferrals for all 10 SPEC §14 questions | S | `.claude/plan.md` |

Total estimated effort: ~5 days. Reserve day 5 for buffer (Firebase native install commonly slips).

---

## Acceptance criteria

- [ ] `npm start` boots the app and the mock learner/admin/super-admin flows work exactly as before.
- [ ] `npm run typecheck` is clean.
- [ ] Smoke entry can call `GET /healthz` and `POST /auth/register` (with throwaway data) against staging from a dev device, returning the documented response envelopes.
- [ ] `ApiError` correctly parses the standard error envelope from at least three different status codes (use `msw` or staging to produce them).
- [ ] `plan.md` §9 has a non-blank decision row for every open question.
- [ ] No new lint warnings (or a noted absence of lint config — see Sprint 8).

---

## Risks & mitigations

| # | Risk | Likelihood | Mitigation |
|---|---|---|---|
| 1 | Firebase native install breaks Android/iOS build | High | Time-box at 2 days. Fall back to JS-only `firebase` package; revisit native later. |
| 2 | Staging URL not ready | Medium | Stand up `msw` handlers that mirror SPEC envelopes; sprint can still close. |
| 3 | Open decisions don't land in time | Medium | Document them as `⏭️ deferred` rather than block the sprint; flag the unblocking PRs in Sprint 2+. |

---

## Demo plan

10-minute internal walkthrough:
1. Open the debug smoke screen → tap "Call /healthz" → show the live response.
2. Show `ApiError` formatting against a forced 404.
3. Walk through `plan.md` §9 to confirm decisions are documented.

---

## Open decisions gating this sprint

None — Sprint 1's job is to *answer* the decisions, not to consume them. See `plan.md` §9.

---

## References

- `.claude/SPEC.md` §1 (Stack additions), §3 (HTTP client)
- `.claude/plan.md` §2 (Phase 0)
