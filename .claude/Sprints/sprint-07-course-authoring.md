# Sprint 7 — Course Authoring (CourseEditor Rebuild)

**Goal:** Rebuild the admin's `CourseEditor` from a flat single-form screen to a full nested-CRUD authoring surface that creates a course end-to-end against the API: course → semesters → subjects → lessons → attachments → publish.
**Phase in plan.md:** Phase 4 (second half — the heaviest sprint)
**Estimated effort:** 1.5–2 weeks (1 engineer)
**Status:** Blocked on Sprint 3 (course model) and Sprint 6 (admin auth + queues)

---

## Sprint goal

The current `CourseEditor` is ~190 lines: title, description, **one** YouTube URL, status pill. The API requires far more: `POST /courses` to create a draft, then nested CRUD on `/semesters`, `/subjects`, `/lessons`, `/attachments`, ending in `POST /courses/:id/publish` with `EMPTY_SEMESTER` precondition.

By the end of this sprint, an admin can build a complete published course from scratch in the UI, watch it appear in the learner catalog within seconds, and confirm a learner can enroll and play the lessons.

This is the **heaviest single sprint** of the migration. Split across multiple PRs; do not attempt to ship in one drop.

---

## Scope (in)

- `@services/api/endpoints/courses.ts` extended for lifecycle (`create`, `update`, `publish`, `unpublish`, `archive`, `softDelete`).
- New endpoints: `semesters.ts`, `subjects.ts`, `lessons.ts`, `attachments.ts`.
- `CoursesList` (admin): all states (`?state=all`), filter chips for draft / published / archived.
- `CourseEditor` rebuild:
  - **Step 1** — course metadata (title, description, cover image URL).
  - **Step 2** — semester management (add / rename / reorder / delete).
  - **Step 3** — subject management within each semester (title, description, `youtubeVideoId`).
  - **Step 4** — lesson management within each subject (title, url, description).
  - **Step 5** — attachment upload via `expo-document-picker` (PDF/DOC/DOCX, ≤ 25 MB).
  - **Step 6** — publish / unpublish / archive / delete actions with `EMPTY_SEMESTER` precondition surfacing.
- `CoursePreview` verified end-to-end for admin previewing drafts (already wired by Sprint 3).

## Out of scope (deferred)

- Drag-to-reorder for semesters/subjects/lessons if the API doesn't expose a reorder endpoint (use up/down arrow buttons that hit `PATCH` with new order values — confirm with backend).
- Rich-text descriptions. Plain text only.
- Image upload for `coverImageUrl` (URL field only — same constraint as profile photo, pending §9 row 5 resolution).
- Real-time collaboration / locking. Last-write-wins is acceptable for v1.

---

## Dependencies

- Sprint 3 complete: API course model in the frontend.
- Sprint 6 complete: admin can sign in and reach the screen.
- Staging course with an admin who has permission to publish.
- Backend confirms: reorder semantics (sortable via `PATCH`?) and `attachmentIds` linkage on `Subject`.

---

## PR breakdown

This sprint MUST be split into 6 PRs. Attempting it as one is unreviewable and won't merge.

| # | PR | Size | Notes |
|---|---|:--:|---|
| 7.1 | `CoursesList` admin view: filters, paginated, status pills | S | |
| 7.2 | `CourseEditor` Step 1+2: course metadata (create+save) and semester CRUD inside it | M | Implements `POST /courses`, `PATCH /courses/:id`, semester `POST` / `PATCH` / `DELETE`. UI: list of semesters with inline edit. |
| 7.3 | `CourseEditor` Step 3: subjects per semester, with `youtubeVideoId` validation (11-char, no URL) | M | Inline error from `INVALID_YOUTUBE_ID`. |
| 7.4 | `CourseEditor` Step 4: lessons per subject (title + url + description) | M | Note: lessons accept any video URL, not just YouTube. |
| 7.5 | `CourseEditor` Step 5: attachment upload via `expo-document-picker` → multipart `POST /subjects/:id/attachments` | M | Client-side pre-validation (MIME, size). Handle `FILE_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`. |
| 7.6 | `CourseEditor` Step 6: publish/unpublish/archive/delete with confirmations + `EMPTY_SEMESTER` UX | S | When `EMPTY_SEMESTER`, highlight the empty semester(s) in red, scroll to first. |

---

## Acceptance criteria

- [ ] Create a brand-new course from `CoursesList` → "+ New" → fill title/description → save → it appears as draft.
- [ ] Add 2 semesters; add 3 subjects per semester; add 2 lessons per subject; upload a PDF on one subject. Publish. The course appears in the learner catalog within one refresh.
- [ ] Attempt to publish a course with an empty semester → see the specific semester highlighted + the friendly `EMPTY_SEMESTER` copy.
- [ ] Submit `youtubeVideoId` of `"https://..."` → see inline `INVALID_YOUTUBE_ID` error pointing at the field.
- [ ] Upload a 30 MB PDF → see `FILE_TOO_LARGE` rejected client-side (before request fires).
- [ ] Upload a PNG → rejected client-side (don't waste a round-trip).
- [ ] Soft-delete a course → it disappears from admin list; learner catalog also no longer shows it.
- [ ] Unpublish a course → learner who was enrolled keeps the row in `MyCourses` (per SPEC §4.6) but can't open `LessonPlayer`.

---

## Risks & mitigations

| # | Risk | Likelihood | Mitigation |
|---|---|---|---|
| 1 | Sprint runs over | **High** | Sprint is pre-split into 6 PRs. Ship them as they're ready — partial progress is still progress. A draft `CourseEditor` that only handles steps 1–3 is more useful than nothing. |
| 2 | Multipart upload misbehaves on Android (typical FormData / Content-Type gotchas) | Medium | Follow SPEC §11 recipe exactly. Test on a real device, not just emulator. |
| 3 | Optimistic UI on deep tree (course → semester → subject) gets out of sync | Medium | Skip optimistic on this screen. Use loading spinners + invalidate. The complexity cost isn't worth the perceived latency win. |
| 4 | `CourseEditor` rendered in `SuperAdminStack` breaks due to new prop shape | Medium | Reviewer opens it from both stacks on every PR. |
| 5 | Backend reorder semantics unclear | Medium | Pin a decision early in the sprint. If no API, ship without reorder (up/down arrows hidden) and add later. |

---

## Demo plan

End-to-end course creation in ~7 min:
1. Admin signs in.
2. Courses → New → fill title/description.
3. Add 2 semesters.
4. Add 2 subjects under each (with real YouTube IDs).
5. Upload a PDF attachment on one subject.
6. Try publish → see `EMPTY_SEMESTER` if any empty.
7. Add the missing subjects → publish succeeds.
8. Swap to learner sim → see it in Catalog, enroll, play a lesson.

---

## Open decisions gating this sprint

- Reorder API semantics — confirm before PR 7.2.
- §9 row 5 (binary upload) — only the **course cover** is affected; lessons/attachments are unaffected.

---

## References

- `.claude/SPEC.md` §5.3 (admin screens), §10 (error UX), §11 (file upload)
- `.claude/plan.md` §6 (Phase 4 — note the pre-split warning)
