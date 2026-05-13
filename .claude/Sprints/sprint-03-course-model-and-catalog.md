# Sprint 3 — Course Model Refactor & Catalog

**Goal:** Adopt the API's 4-level course hierarchy (`Course → Semester → Subject → Lesson`) in the frontend, then wire the public-read catalog flows to it.
**Phase in plan.md:** Phase 2 (first half — the model refactor + reads)
**Estimated effort:** 1.5 weeks (1 engineer) — **this is the riskiest sprint of the migration**
**Status:** Blocked on Sprint 2

---

## Sprint goal

The current frontend `Course` is **flat** — a single `syllabus: SyllabusSection[]` with each section containing `Lesson[]` (just title/time/status). The API is **four levels deep**: a Course has Semesters; each Semester has Subjects (the unit of progress and the YouTube anchor); each Subject has Lessons (individual videos).

By the end of this sprint:
- The frontend type model matches the API exactly.
- `Catalog`, `CourseDetail`, `Search` consume the real API.
- `LessonPlayer` may still write to mocks, but it reads from the new model.

Why this is risky: every screen that currently renders `course.syllabus` has to be reshaped. Multiple components (`CourseRow`, `CourseCover`, `CourseCard`) reference `Course` fields directly.

---

## Scope (in)

- `src/types/course.ts` reshaped per SPEC §4.2 option A (full hierarchy).
- `src/data/courses.ts` updated to match (or removed, if Sprint 3 finishes Catalog and CourseDetail end-to-end).
- `@services/api/endpoints/courses.ts` (`list`, `get`).
- React Query hooks: `useCoursesList`, `useCourse`.
- Screens wired: `Catalog`, `CourseDetail` (with full semester/subject tree rendering), `Search`.
- `CourseDetail.SyllabusList` rebuilt as a 3-level expandable tree (Semester → Subject → Lesson collapse states).
- Placeholder rendering for fields the API doesn't yet expose (`instructor`, `rating`, `students`, `time`) — see SPEC §4.2.

## Out of scope (deferred)

- Enroll/withdraw mutations on `CourseDetail`. (Sprint 5.)
- `LessonPlayer` progress mutations. (Sprint 5.)
- Admin-side course list/editor. (Sprints 6–7.)
- Search server-side `q=` if backend doesn't support it; ship a clear empty state and a TODO.

---

## Dependencies

- Sprint 2 complete: auth working, `User` type stable.
- `plan.md` §9 rows 2, 3, 4, 8 ideally decided (course metadata, search, learner stats, enrollmentCount). Non-blocking — fall back to placeholders if not.
- Staging seeded with at least 3 published courses, each with ≥ 2 semesters and ≥ 3 subjects total.

---

## PR breakdown

| # | PR | Size | Notes |
|---|---|:--:|---|
| 3.1 | **The Course model refactor.** Reshape `src/types/course.ts` to `Course → semesters[] → subjects[] → lessons[]`. Update `src/data/courses.ts` seed. Type-fix every consumer (`CourseRow`, `CourseCover`, `CourseCard`, `CourseDetail`, `MyCourses`, `Home`, etc.). | **L** | Land as **one PR**. `npm run typecheck` is the gate. Reviewer walks through `CourseDetail` and `LessonPlayer` manually. |
| 3.2 | `@services/api/endpoints/courses.ts` + `useCoursesList` (infinite query) + `useCourse` | M | Tested with `msw`. |
| 3.3 | Rewire `Catalog` to `useCoursesList()` with infinite scroll on `FlatList.onEndReached` | S | Read `total` for the header count. |
| 3.4 | Rewire `CourseDetail` to `useCourse(id)` rendering the full tree. Rebuild `SyllabusList` as a 3-level expander. | M | Keep the existing `ReviewList` empty stub if reviews aren't on the API. |
| 3.5 | Rewire `Search`. If backend supports `q=` (decision in §9 row 3), wire that; otherwise paginated client-side filter with a "Refine query" hint. | M | |
| 3.6 | **Fallback only — not always needed:** if 3.1 blows up, add `src/services/api/adapters/course.ts` to convert API → flat frontend shape, keep types flat | M | Only land if 3.1 cannot complete in time. |

---

## Acceptance criteria

- [ ] `npm run typecheck` clean.
- [ ] Catalog scrolls and fetches more pages from staging.
- [ ] Tapping a course opens `CourseDetail` populated from `GET /courses/:id`, including the full semester/subject tree.
- [ ] Each Subject's `youtubeVideoId` is consumable by the existing `YouTubeEmbed` component without modification (this is the whole reason to adopt the 11-char ID convention).
- [ ] Empty/loading/error states are visible (force them with airplane mode + dev tools).
- [ ] Search returns relevant results (or shows the "search coming soon" empty state if backend lacks `q=`).
- [ ] Snapshot fixture of a pre-refactor `Course` JSON is saved at `__tests__/fixtures/legacy-course.json` for regression reference.

---

## Risks & mitigations

| # | Risk | Mitigation |
|---|---|---|
| 1 | The model refactor breaks `CourseRow` / `CourseCard` / `CourseCover` in subtle visual ways | Have a design reviewer compare the rendered card/row screenshots before and after on the same seed data. |
| 2 | Missing course metadata (`instructor`, `rating`, etc.) makes the catalog look broken | Render explicit "—" or hide the row; don't show "undefined". |
| 3 | Sprint runs over | The adapter fallback (3.6) is the escape hatch — it preserves the flat type and unblocks Sprints 4–5. Accept that the refactor reschedules to Sprint 8. |
| 4 | `LessonPlayer` references fields that no longer exist | Keep `LessonPlayer` reading from mocks this sprint; reshape only the bits the new types force. |

---

## Demo plan

- Catalog scrolling against staging with 3+ courses.
- Open a course → expand semesters → expand subjects → tap a subject → `LessonPlayer` loads the right YouTube ID.
- Sign in as admin (via the API directly), publish a new course in staging, re-open Catalog → see it appear.

---

## Open decisions gating this sprint

- `plan.md` §9 row 3 (search `q=`) — non-blocking but determines whether 3.5 ships search or an empty state.
- Rows 2, 4, 8 (metadata, learner stats, enrollment count) — non-blocking; placeholders OK.

---

## References

- `.claude/SPEC.md` §4.2 (Course model), §5.2 (learner screens), §12 (pagination)
- `.claude/plan.md` §4 (Phase 2)
