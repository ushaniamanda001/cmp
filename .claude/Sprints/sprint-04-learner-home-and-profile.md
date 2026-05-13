# Sprint 4 — Learner Home & Profile

**Goal:** Wire the learner's personal-context screens (`Home`, `MyCourses`, `Notifications` list, `Profile`, `EditProfile`, voluntary `ChangePassword`) to the API. Read-only first; mutations on profile + voluntary change-password ship in this sprint, notification/enrollment mutations defer to Sprint 5.
**Phase in plan.md:** Phase 2 (second half) + part of Phase 3
**Estimated effort:** 1 week (1 engineer)
**Status:** Blocked on Sprint 3

---

## Sprint goal

After this sprint, a learner can sign in, see their personalized `Home` with "Continue Learning," browse their enrollments on `MyCourses`, view their notifications, and edit their own profile — all against the API. The only learner actions still on mocks at sprint end are: enroll/withdraw, mark-as-complete, and mark-notification-as-read (Sprint 5).

---

## Scope (in)

- `@services/api/endpoints/me.ts` extended for `enrollments` (list) and `notifications` (list).
- `@services/api/endpoints/progress.ts` (read-only: `GET /me/progress/courses/:courseId`).
- React Query hooks: `useMyEnrollments`, `useMyNotifications`, `useCourseProgress`.
- `Home`: "Continue Learning" card uses the most-recently-updated approved enrollment + that course's progress, deep-linking to `LessonPlayer` with `subjectId: lastAccessedSubjectId`.
- `MyCourses`: list from `GET /me/enrollments`, segmented by `state` (pending / approved / rejected / withdrawn) with `TabStrip`.
- `Notifications`: list from `GET /me/notifications`, newest first, with category-derived `tone` and `ico` per SPEC §4.5.
- `Profile`: refetch `GET /me` on tab focus; derive `joined` text from `createdAt`. Render `UserStats` with API-derived values where possible; show "—" for `hours`/`streak` (SPEC §8.2).
- `EditProfile` save → `PATCH /me`. Avatar upload behavior per `plan.md` §9 row 5 decision.
- Learner-facing `ChangePassword` → `POST /me/change-password`.

## Out of scope (deferred)

- Enroll / withdraw mutations on `CourseDetail`. (Sprint 5.)
- Notification mark-read mutations. (Sprint 5.)
- `LessonPlayer` progress mutations. (Sprint 5.)
- Attachment download. (Sprint 5.)
- Certificates screen — pending `plan.md` §9 row 6.

---

## Dependencies

- Sprint 3 complete: `Course` model in API shape; `Catalog` and `CourseDetail` live.
- Staging seeded with: a learner who has ≥ 1 approved enrollment + ≥ 1 pending + ≥ 1 rejected, with progress recorded on the approved one.
- `plan.md` §9 rows 4 (stats), 5 (photo upload), 7 (`city` field) ideally decided.

---

## PR breakdown

| # | PR | Size | Notes |
|---|---|:--:|---|
| 4.1 | `@services/api/endpoints/me.ts` extended (`enrollments.list`, `notifications.list`) + `endpoints/progress.ts` (read-only) + hooks | M | |
| 4.2 | `Home` rebuilt: hero greeting from `currentUser`, Continue Learning card from latest enrollment + progress | M | Empty state when no enrollments. |
| 4.3 | `MyCourses` wired with `TabStrip` segments | S | |
| 4.4 | `Notifications` read-only list with category-derived presentation | S | Long-press → reveal `requestId` for support (groundwork for Sprint 8). |
| 4.5 | `Profile` view: refetch on focus; stats compose from enrollments + progress where possible | S | Show "—" for unmapped fields. |
| 4.6 | `EditProfile` save → `PATCH /me` (firstName, lastName, profilePhotoUrl) | S | Avatar upload per §9 row 5 decision. |
| 4.7 | Learner-facing `ChangePassword` → `POST /me/change-password` with current + new | S | Inline `VALIDATION_ERROR.details` rendering. |

---

## Acceptance criteria

- [ ] After signing in as a seeded learner, `Home` shows their name and a Continue Learning card linking to the right subject inside the right course.
- [ ] `MyCourses` shows correct counts per tab; switching tabs filters correctly.
- [ ] Pulling-to-refresh on `MyCourses` and `Notifications` re-fetches.
- [ ] `Profile` shows current data after returning from `EditProfile`.
- [ ] `EditProfile` displays inline error if you submit `firstName: ''` (`VALIDATION_ERROR.details.firstName[0]`).
- [ ] Changing password with wrong current password shows the right error copy.
- [ ] No more `src/data/{user,notifications}.ts` references in any wired screen (visible in `git grep`).

---

## Risks & mitigations

| # | Risk | Mitigation |
|---|---|---|
| 1 | `lastAccessedSubjectId` is `null` on a fresh seed → Continue Learning has no target | Fall back to first incomplete subject in the most-recently-enrolled course. |
| 2 | Notification `category` strings are not yet finalized backend-side | Build the icon/tone map as an exhaustive `Record<KnownCategory, ...>` with a `default` fallback so unknown categories don't crash. |
| 3 | `UserStats` placeholders look ugly | Coordinate with design — "—" or skeleton style — before shipping. |

---

## Demo plan

- Sign in as the seeded learner.
- `Home`: show Continue Learning card resuming the right place.
- `MyCourses`: tab through Pending / Approved.
- `Notifications`: scroll the list (read state still bogus — mutations land in Sprint 5).
- `Profile` → `EditProfile`: change first name → save → see it reflected on `Profile` and `Home` greeting.
- `ChangePassword`: wrong current password → see correct error; right current password → success.

---

## Open decisions gating this sprint

- §9 row 5 (profile photo upload) — gates PR 4.6. If undecided, ship as URL-only text field.

---

## References

- `.claude/SPEC.md` §4 (type mapping), §5.2 (learner screen map), §8.2 (learner stats), §8.3 (Continue Learning)
- `.claude/plan.md` §4 (Phase 2), §5 (Phase 3)
