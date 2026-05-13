# Sprint 5 — Enrollment, Progress & Notifications (Learner End-to-End)

**Goal:** Close out the learner journey. After this sprint, a learner can do **every** action from registration through course completion against the live API — no mocks involved on the learner side.
**Phase in plan.md:** Phase 3
**Estimated effort:** 1 week (1 engineer)
**Status:** Blocked on Sprint 4

---

## Sprint goal

This is the "happy path moment": demo a full learner journey end-to-end against staging.
1. Register → admin approves → sign in.
2. Browse catalog → enroll → admin approves enrollment.
3. Open course → watch a subject → progress recorded.
4. Mark subject complete (auto at 90% or manual).
5. Notification arrives → mark as read.
6. Download an attachment.

Every step writes to the real backend.

---

## Scope (in)

- `@services/api/endpoints/enrollments.ts` (`enroll`, `withdraw`).
- `@services/api/endpoints/progress.ts` extended (`completeSubject`, `accessSubject`).
- `@services/api/endpoints/attachments.ts` (`getDownloadUrl`).
- React Query mutations: `useEnroll`, `useWithdraw`, `useMarkSubjectAccessed`, `useMarkSubjectComplete`, `useMarkNotificationRead`, `useMarkAllNotificationsRead`.
- `CourseDetail`: Enroll / Withdraw buttons with full error-code handling (SPEC §10).
- `LessonPlayer`:
  - `POST /progress/subjects/:id/access` fired on mount (debounce so quick scrubs don't spam).
  - YouTube playback progress watcher → call `complete` at ≥ 90%.
  - "Mark complete" button as manual fallback.
  - "Download attachment" buttons → `GET /attachments/:id/download-url` → `Linking.openURL`.
- `Notifications`: mark-one (`POST /me/notifications/:id/read`) and mark-all (`POST /me/notifications/read-all`).
- End-to-end integration test of the learner journey using `@testing-library/react-native` + `msw`.

## Out of scope (deferred)

- Any admin/super-admin flows. (Sprint 6+.)
- Background sync / offline queueing for progress events. Out of scope for v1.

---

## Dependencies

- Sprint 4 complete: `Home`, `MyCourses`, `Notifications` (read), `Profile`/`EditProfile` all on API.
- Staging seeded with: a course the learner is *not* yet enrolled in; an approved enrollment in another course with attachments; a Subject with a real YouTube ID for the 90% watcher test.

---

## PR breakdown

| # | PR | Size | Notes |
|---|---|:--:|---|
| 5.1 | `@services/api/endpoints/enrollments.ts` + hooks | S | |
| 5.2 | `CourseDetail` Enroll/Withdraw with full error mapping | S | Handle `ENROLLMENT_PENDING`, `ALREADY_ENROLLED`, `COOLOFF_ACTIVE` per SPEC §10 — disable button + show local state rather than erroring. |
| 5.3 | `@services/api/endpoints/progress.ts` extended + hooks | S | |
| 5.4 | `LessonPlayer` access ping on mount + manual "Mark complete" | M | Debounce access pings to 1/sec. |
| 5.5 | `LessonPlayer` auto-complete at ≥ 90% playback via `YouTubeEmbed` postMessage bridge | M | Requires extending `YouTubeEmbed` to emit a `playback` event with `currentTime/duration`. Mark complete is idempotent so spurious fires are safe. |
| 5.6 | `@services/api/endpoints/attachments.ts` + download-url flow on `LessonPlayer` | S | Handle `ENROLLMENT_REQUIRED` (403) per SPEC §10. |
| 5.7 | `Notifications` mark-one + mark-all-read mutations with optimistic update | S | Invalidate `['me','notifications']` on settle. |
| 5.8 | E2E integration test: full learner journey with `msw` mocks | M | One spec, six steps, asserts on user-visible state at each step. |

---

## Acceptance criteria

- [ ] Tapping Enroll on a course the learner is not in submits the request and the button switches to "Pending withdraw."
- [ ] Tapping Enroll a second time shows the friendly `ENROLLMENT_PENDING` copy, not a generic error.
- [ ] Opening a subject records `lastAccessedAt`; resuming `Home` Continue Learning sends the user back to that subject.
- [ ] Playing past 90% of a YouTube subject auto-marks complete without the user tapping anything.
- [ ] Pulling progress via `GET /me/progress/courses/:courseId` reflects the new `completionPercent`.
- [ ] Notification badge on the tab updates after mark-as-read.
- [ ] Tapping a PDF attachment opens it in the device's PDF viewer (or browser).
- [ ] E2E test passes locally and against `msw` in CI.

---

## Risks & mitigations

| # | Risk | Mitigation |
|---|---|---|
| 1 | YouTube 90% detection is unreliable on web/Android | Always keep manual "Mark complete" button visible. Auto-complete is best-effort. |
| 2 | Optimistic notification read state drifts from server | Wrap in `onSettled` that re-fetches; if reconcile fails, snap back. |
| 3 | `LessonPlayer` is rendered as a "modal" over `Tabs` — focus/blur lifecycle is tricky | Use `useFocusEffect` from React Navigation to fire access pings only when actually visible. |
| 4 | Cooloff timer (`COOLOFF_ACTIVE`) has no client-visible expiry | Backend response body is the source of truth; show "Try again later" with no specific time until backend exposes one. |

---

## Demo plan

Run the full journey in ~5 min:
1. New incognito staging account → register.
2. Admin approves via API.
3. Sign in.
4. Catalog → tap a course → Enroll.
5. Admin approves enrollment via API.
6. `MyCourses` → tap approved course → tap subject → watch the YouTube video to ≥ 90% → auto-complete fires.
7. Pop back to `Home` → progress card shows new completion %.
8. `Notifications` → tap notification → mark all read.

---

## Open decisions gating this sprint

None blocking. §9 row 9 (push tokens) stays deferred.

---

## References

- `.claude/SPEC.md` §5.2 (learner flows), §8.3 (Continue Learning), §10 (error UX), §11 (attachments)
- `.claude/plan.md` §5 (Phase 3)
