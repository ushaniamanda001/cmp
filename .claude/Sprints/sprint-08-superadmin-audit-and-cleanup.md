# Sprint 8 — Super Admin, Audit Log, Hardening & Cleanup

**Goal:** Ship the super-admin scope (admin management, audit log, dual-role mode), then close out the migration: delete the mocks, tighten error UX, add a CI gate, and refresh the project docs.
**Phase in plan.md:** Phase 5 + Phase 6 (collapsed)
**Estimated effort:** 1 week (1 engineer)
**Status:** Blocked on Sprint 7

---

## Sprint goal

Two halves:

1. **Super-admin features** — admin account management (`AdminList`, `CreateAdmin`, `AdminDetail`), promote-student-to-admin, audit log viewer, "view as student" mode for dual-role admins.
2. **Cleanup** — delete `src/services/admin/*`, delete unused `src/data/*` mock files, lint config, e2e smoke, refresh CLAUDE.md and SPEC.md to reflect the post-migration state.

After this sprint, **zero references to `@services/admin/*` remain in the codebase** outside of git history. The mocks are gone.

---

## Scope (in)

### Super admin
- `@services/api/endpoints/superAdmin.ts` (`admins.list/get/create/suspend/reactivate/delete`, `users.makeAdmin`).
- `@services/api/endpoints/auditLog.ts`.
- `AdminList`, `CreateAdmin`, `AdminDetail` screens wired.
- "Promote to admin" button on `StudentDetail` when viewer is super-admin.
- `AuditLog` screen with full filter set (`actorUid`, `action`, `category`, `targetType`, `targetId`, `from`, `to`).
- Dual-role "View as student" toggle for users whose `roles` includes both `admin` and `student` (SPEC §7.4).

### Cleanup
- Delete `src/services/admin/adminService.ts`, `moduleService.ts`, `index.ts`.
- Delete `src/data/{user,notifications,certificates}.ts` (and `src/data/courses.ts` if Sprint 3 left it unused).
- Delete `src/store/index.ts` placeholder.
- Delete `Certificates` screen if `plan.md` §9 row 6 closed as "no API."
- Tighten error UX: every `ApiError` lands on the right screen, every fallback toast includes a long-press to copy `requestId`.
- Add an ESLint config (none currently committed) and wire `npm run lint` into a basic CI check.
- E2E smoke test (Maestro recommended, since the team is Android-focused) covering the learner journey.
- Refresh `CLAUDE.md` and `.claude/SPEC.md` for post-migration state.

## Out of scope (deferred)

- Push notifications (still no API).
- Internationalization.
- Offline mode.
- Real-time audit log streaming — paginated read is enough.

---

## Dependencies

- Sprint 7 complete: courses can be authored against the API.
- A seeded super-admin account in staging (`root@edupath.app`).
- At least 50 audit log entries in staging across multiple categories for filter testing.
- `plan.md` §9 rows 6 (certificates), 10 (dual-role pattern) decided.

---

## PR breakdown

| # | PR | Size | Notes |
|---|---|:--:|---|
| 8.1 | `@services/api/endpoints/superAdmin.ts` + `auditLog.ts` + hooks | S | |
| 8.2 | `AdminList` + `CreateAdmin` + `AdminDetail` (view, suspend, reactivate, delete) | M | `CreateAdmin` form posts `firstName`, `lastName`, `email`, `initialPassword` — validate password against `@utils/passwordPolicy` before submit. |
| 8.3 | "Promote to admin" button on `StudentDetail` for super-admin viewers → `POST /super-admin/users/:uid/make-admin` | S | Confirm modal; success refreshes the user view. |
| 8.4 | `AuditLog` with paginated infinite scroll + filter sheet for all 7 filter params + date range picker | M | Empty `payload` per SPEC §15.1 — don't try to render it. |
| 8.5 | Dual-role "View as student" mode switch per SPEC §7.4 | M | Add a `viewMode: 'admin' \| 'student'` context. Render `AppStack` when learner mode is active for a user with both roles. Persist choice in `expo-secure-store` so it survives reload. |
| 8.6 | Delete `src/services/admin/*`, `src/data/*` (verify nothing imports them) + `src/store/index.ts` | S | `npm run typecheck` is the gate. Also remove the seed-account section from `CLAUDE.md`. |
| 8.7 | Tighten error UX: global `ErrorBoundary`, toast with copyable `requestId`, "Session expired" sign-out screen for repeated 401 | S | |
| 8.8 | ESLint config + `npm run lint` wired; add a GitHub Actions workflow that runs typecheck + lint + jest on PRs | M | If no CI exists, this is the first one — keep it minimal. |
| 8.9 | E2E smoke (Maestro) — single happy-path test: learner registers → admin approves → learner enrolls → admin approves → learner plays a subject | M | Runs against staging. |
| 8.10 | Refresh `CLAUDE.md` (drop mock seed accounts, drop "frontend-only by design" line, add API client section). Refresh `.claude/SPEC.md` to mark resolved decisions. Mark `.claude/plan.md` as completed. | S | |

---

## Acceptance criteria

- [ ] Super-admin can create an admin → new admin can sign in immediately.
- [ ] Super-admin suspends an admin → that admin's next sign-in fails as `suspended`.
- [ ] Super-admin deletes an admin → admin disappears from `AdminList`; their `uid` returns 404 from `/super-admin/admins/:uid`.
- [ ] Promote a student → on the student's next sign-in, they land in `AdminStack` (or see the dual-role toggle, depending on §9 row 10 decision).
- [ ] Audit log shows entries for every action above, with correct `actor`, `targetType`, `targetId`. All 7 filters narrow results correctly.
- [ ] `git grep -l "services/admin"` returns zero matches in `src/`.
- [ ] `git grep -l "src/data"` returns zero matches in `src/` (or only the type-side files that survived intentionally).
- [ ] CI green: typecheck + lint + jest + Maestro smoke.
- [ ] `CLAUDE.md` no longer describes mock seed accounts.

---

## Risks & mitigations

| # | Risk | Mitigation |
|---|---|---|
| 1 | "View as student" mode breaks navigation re-entry (a half-finished mutation in admin mode that resolves in student mode) | Disable the toggle while any mutation is in-flight; show a "switching..." overlay. |
| 2 | Delete-mocks PR (8.6) breaks a forgotten import | Run the app fresh after the PR; click through every screen. `npm run typecheck` catches *type* issues, not screens that just stopped rendering. |
| 3 | Maestro tests are flaky | Tag as `@smoke` and require only on main-branch merges; PR builds run typecheck + jest only. |
| 4 | The audit log filter sheet becomes a UX wall | Hide advanced filters (target type/id, IP) behind an "Advanced" expander; default-show actor/action/category/date. |
| 5 | Lint config introduces hundreds of new warnings | Land lint config with a generous baseline (warnings only, not errors) in 8.8; a separate clean-up PR tightens later. |

---

## Demo plan (final demo of the whole migration)

This is the **migration completion demo**. Walk through:

1. Super-admin signs in → creates a new admin → opens audit log → sees `admin.created` entry.
2. Super-admin promotes a student to admin → student receives a notification → student signs in → flips dual-role toggle → sees both admin and student capabilities.
3. New admin creates a course end-to-end (the Sprint 7 demo, condensed).
4. New student registers → admin approves → enrolls → completes a subject → progress reflects on `Home`.
5. Open the audit log → every action from the demo is recorded with the right actor and target.
6. Open `package.json` and `src/services/`: confirm no `admin/` folder remains.

---

## Open decisions gating this sprint

- §9 row 6 (certificates) — gates PR 8.6 (delete or keep `Certificates` screen).
- §9 row 10 (dual-role pattern) — gates PR 8.5 implementation details.

---

## Post-migration follow-ups (not in this sprint)

These are deliberate non-goals that should be tracked on the team backlog:
- Push notifications (FCM token endpoint needed).
- Internationalization.
- Offline mode + progress queue.
- Performance budgets (cold start, list virtualization).
- The dropped fields (`hours`, `streak`, `city`, certificates) — revisit once the backend exposes them.

---

## References

- `.claude/SPEC.md` §5.4 (super-admin screens), §7.4 (dual-role), §8.5 (audit log shape), §15 (acceptance checklist)
- `.claude/plan.md` §7 (Phase 5), §8 (Phase 6)
- `CLAUDE.md` — to be updated by PR 8.10
