# Sprint 6 — Admin Queues & User Management

**Goal:** Wire the admin-side queues (`PendingRegistrations`, `EnrollmentRequests`) and user management (`StudentsList`, `StudentDetail`) to the API. After this sprint, admins can clear their inbox and manage student accounts end-to-end against the live backend.
**Phase in plan.md:** Phase 4 (first half — queues + students; course authoring is Sprint 7)
**Estimated effort:** 1 week (1 engineer)
**Status:** Can run in parallel with Sprint 5 (no shared screens). Blocked on Sprint 2.

---

## Sprint goal

By the end: a real admin (signed in via Firebase, same flow as a learner) can review the registration queue, approve/reject in bulk, review enrollment requests, search students, view profiles, and suspend/reactivate accounts. The audit log records everything correctly server-side (verifying via direct API read is fine — `AuditLog` screen lands in Sprint 8).

Note: `AdminStack` shares almost every screen with `SuperAdminStack` (see `CLAUDE.md` — admin screens reused in super-admin stack). Verify both stacks render correctly on each PR.

---

## Scope (in)

- `@services/api/endpoints/registrations.ts`, `adminEnrollments.ts`, `users.ts`.
- React Query hooks for each.
- `AdminDashboard` counts: compose from `?limit=1` queries reading `total` on each list endpoint (no dedicated stats endpoint exists).
- `PendingRegistrations`: list, approve one, reject with reason, **bulk approve** (handle partial success).
- `EnrollmentRequests`: list (filterable by course), approve, reject with reason.
- `StudentsList`: list, filter by status, search by name/email (client-side filter if no server param).
- `StudentDetail`: view full profile, suspend, reactivate.
- Smoke-test that all of the above also work when rendered inside `SuperAdminStack`.

## Out of scope (deferred)

- Course list / editor / preview from admin perspective. (Sprint 7.)
- Super-admin–only screens (`AdminList`, `CreateAdmin`, `AdminDetail`, `AuditLog`). (Sprint 8.)
- Promote student → admin button on `StudentDetail` (super-admin only). (Sprint 8.)
- Real-time queue refresh — poll on focus + manual refresh is enough for now.

---

## Dependencies

- Sprint 2 complete: admin can sign in.
- Staging seeded with: ≥ 5 pending registrations; ≥ 3 pending enrollment requests across ≥ 2 courses; ≥ 10 students in mixed statuses.
- Backend confirms `bulk-approve` partial-success response shape per SPEC §9.4.

---

## PR breakdown

| # | PR | Size | Notes |
|---|---|:--:|---|
| 6.1 | `@services/api/endpoints/registrations.ts` + `adminEnrollments.ts` + `users.ts` + hooks | M | |
| 6.2 | `AdminDashboard` rewrite: 4 KPI tiles fed by `total` from `?limit=1` queries | S | Cache for 30s — these are heavy enough not to refire every focus. |
| 6.3 | `PendingRegistrations`: list + single approve + reject with reason modal | M | |
| 6.4 | `PendingRegistrations`: bulk approve with multi-select UI + partial-success result modal | M | UI must surface which IDs failed and why (the `failed[].reason` field). |
| 6.5 | `EnrollmentRequests`: list with course filter + approve + reject | M | |
| 6.6 | `StudentsList`: list, filter chips by status, search bar | S | If no server `q=` for users, filter client-side on the current page. |
| 6.7 | `StudentDetail`: view + suspend + reactivate. Disable suspend on already-suspended accounts. | S | Verify visible from `SuperAdminStack` too. |

---

## Acceptance criteria

- [ ] `AdminDashboard` shows real counts that update after approving a registration.
- [ ] Approving a single registration moves the student to `approved` (verify via `GET /users/:uid`).
- [ ] Rejecting a registration with a reason — the student receives a notification (verify via the student's `GET /me/notifications`).
- [ ] Bulk approve with one intentionally-already-approved ID in the list: succeeds for the others, surfaces the failure with the API-provided `reason`.
- [ ] Approving an enrollment: the student's `MyCourses` "Approved" tab updates after refresh.
- [ ] Suspending a student: the next sign-in attempt by that student returns `SignInResult.reason === 'suspended'`.
- [ ] All flows work identically when accessed from `SuperAdminStack`.

---

## Risks & mitigations

| # | Risk | Mitigation |
|---|---|---|
| 1 | Bulk approve partial success UI gets cluttered | Use a simple modal: "✓ 12 approved · ⚠ 2 failed (tap to see)". |
| 2 | Multi-select selection state is lost on pagination | Persist selected IDs in component state; show selection count above the list. |
| 3 | Admin clicks suspend on themselves | Backend should reject self-suspend; UI hides the button on `currentUser.uid === target.uid` as belt-and-suspenders. |
| 4 | `PendingRegistrations` screen reused-with-prop wrapper (see `AdminStack.tsx` — `(props) => <PendingRegistrationsScreen onBack={...} />`) breaks under new data shape | Reviewer manually opens it from both stacks. |

---

## Demo plan

- Sign in as `priya.admin@edupath.app` (seed admin).
- Dashboard → tap pending registrations → bulk-select 3 → approve → show partial-success modal.
- Tap enrollment requests → approve one → flip to learner session on a second device/sim → see the new enrollment appear.
- Students → search → open one → suspend → sign-in attempt fails on learner session.

---

## Open decisions gating this sprint

None blocking. (If `q=` on `/users` is added later, swap the client-side filter in 6.6 for a server query — easy follow-up.)

---

## References

- `.claude/SPEC.md` §5.3 (admin screen map), §10 (error UX)
- `.claude/plan.md` §6 (Phase 4)
- `CLAUDE.md` (the shared-screen wrinkle between `AdminStack` and `SuperAdminStack`)
