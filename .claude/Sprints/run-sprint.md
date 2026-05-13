# run-sprint.md — How to execute a sprint

This is the runbook for picking up one of the `sprint-*.md` files in this folder and shipping it. Read this once at the start of each sprint; refer to it during the sprint when you hit one of the common gotchas in §6.

---

## 1. Before you start

Confirm all of the following before opening the first PR. If any fails, fix it before proceeding — a half-prepared sprint costs more time than a delayed start.

- [ ] **Previous sprint closed.** Its acceptance checklist is fully ticked. If it isn't, the cleanest move is to finish it first, not start a new one in parallel.
- [ ] **Dependencies satisfied.** Read the "Dependencies" section of your sprint file. Every item there is a hard gate.
- [ ] **Open decisions resolved.** Cross-check the "Open decisions gating this sprint" section against `.claude/plan.md` §9. Don't start a PR that depends on an unresolved decision — file the question first.
- [ ] **Staging is healthy.** Hit `GET /healthz` and `GET /readyz` (via Sprint 1's smoke entry). If staging is down, escalate to the backend team before starting.
- [ ] **Local environment current.** `git pull --rebase`, `npm install`, `npm run typecheck` clean on `main`.

---

## 2. Sprint kickoff (10 min)

1. **Read the sprint file end-to-end.** Don't skim. The "Risks & mitigations" section is where prior sprints' lessons live.
2. **Read the referenced SPEC sections.** Every sprint file lists them under "References." The PR breakdown assumes you've read them.
3. **Decompose into a working order.** The PR table is ordered intentionally — top to bottom is the recommended sequence. If you want to deviate, write down why first.
4. **Estimate against the sprint budget.** If the sum of size estimates (S=½d, M=1–2d, L=3–5d, XL=1+wk) exceeds the sprint window, flag it immediately. Better to descope on day 1 than ship a half-finished sprint.

---

## 3. Per-PR workflow

For every row in the sprint file's PR breakdown table:

### 3.1 Branch

```
git checkout -b feat/api-<sprint>.<pr>-<slug>
# e.g.  feat/api-2.5-signin-firebase
```

### 3.2 Implement

- Stay within the PR's scope. If you find something else worth fixing, write it down in `.claude/plan.md` §12 or open a separate issue — don't expand the PR.
- Touch only the files listed in "Files touched / Notes" when possible. Adding files is fine; modifying out-of-scope files is a flag for the reviewer.
- Use the dedicated tools (Edit, Glob, Grep) over Bash; this matches `CLAUDE.md` conventions.
- Don't introduce new abstractions for hypothetical reuse. Three similar files beats a premature factory.

### 3.3 Verify (local, in this order)

1. `npm run typecheck` — must be clean.
2. `npm test` — must pass (Sprint 1 adds the first meaningful test; coverage grows from there).
3. `npm start` — boot the app, exercise the feature you just built **and** at least one unrelated screen to catch regressions.
4. Force an error path. Airplane mode, then trigger the feature — confirm the UI shows the right `ApiError` copy, not a white screen.

### 3.4 Open the PR

PR title: same as the row's "PR" column.
PR body:

```markdown
**Sprint:** <#> — <name>
**PR row:** <#>
**SPEC refs:** §X, §Y
**Closes decision:** plan.md §9 row N  ← only if applicable

## What this changes
<1-2 sentences>

## How I tested
- [ ] typecheck
- [ ] jest
- [ ] manual: <which device/sim, which screens>
- [ ] error path: <what I forced and what I saw>

## Notes for reviewer
<anything non-obvious; explicit callouts for cross-stack screens — see §6.3>
```

### 3.5 Review

Self-review the diff before requesting review from someone else. Look for:
- Dead imports.
- `console.log` / `TODO` left in.
- Out-of-scope edits.
- Hardcoded URLs or tokens (these never leave Sprint 1).

### 3.6 Merge & track

After merge, check the row off in the sprint file (commit the tick as a tiny housekeeping change, or batch them weekly). The file is a living document; if it stays at "0/8 done" the whole sprint, you've lost your status board.

---

## 4. Mid-sprint health checks

Every 2–3 days:

- **Are you on pace?** Compare ticked rows vs. days elapsed. If you're behind, descope **now** — pull a row out of scope and add it to the next sprint, don't compress quality.
- **Is the decision tracker still green?** New decisions sometimes surface mid-sprint. Get them resolved before they block you.
- **Is staging still healthy?** Same `/healthz` check from §1.

If you find yourself **rewriting code you wrote two days ago** to keep up with backend changes, stop coding and re-sync the SPEC with the backend team first. Code churn from contract drift is the single most expensive failure mode in this migration.

---

## 5. Sprint exit (closing the sprint)

A sprint is done when:

1. **Every acceptance criterion is ticked.** No exceptions, no "we'll fix it next sprint." Either tick it or move it to the next sprint explicitly.
2. **Demo plan executed live** against staging. Record it (a 5-min screen capture is enough). Save it; future sprints reference it for regression context.
3. **Sprint file marked complete.** Set the front-matter "Status" line to `Done — YYYY-MM-DD` with the demo recording link.
4. **`plan.md` §9 updated** for any decisions that landed during the sprint.
5. **CLAUDE.md re-read.** If the sprint changed an architectural fact in CLAUDE.md, update CLAUDE.md before starting the next sprint. (Sprint 8 has a dedicated PR for this; earlier sprints update only when the change is structural.)

---

## 6. Common gotchas (lessons from this codebase)

### 6.1 Path aliases declared twice

If you add a new alias (e.g. `@services/api`), update **both** `tsconfig.json` `compilerOptions.paths` **and** `babel.config.js` `babel-plugin-module-resolver`. Forgetting one produces "works in tsc, breaks in Metro" or vice versa.

### 6.2 Mock state doesn't persist across Metro reloads

The mock services lose state on reload. This is intentional. If you write a test that depends on mock state across reloads, the test is wrong — fix it, don't add persistence.

### 6.3 Admin screens are reused inside `SuperAdminStack`

`PendingRegistrations`, `EnrollmentRequests`, `StudentsList`, `StudentDetail`, `CoursesList`, `CourseEditor`, `CoursePreview` are registered in **both** `AdminStack` and `SuperAdminStack`. Every change to one is implicitly a change to the other. Manually verify both stacks on every admin/super-admin PR.

### 6.4 `User` is in two places

The seed `User` in `src/data/user.ts` and the `u_learner_demo` record in `seedUsers` (`adminService.ts`) share an `id`/`uid` on purpose. While the mocks still exist, don't divorce them.

### 6.5 Status bar color comes from `colors.primary`

`App.tsx` reads `colors.primary` for the StatusBar. If you change theme tokens, the system bar color follows — verify on Android.

### 6.6 `src/primary-designs/` is not app code

Excluded from `tsconfig.json`. Treat as visual reference only. Never import from it.

### 6.7 YouTube IDs vs URLs

The API's `Subject.youtubeVideoId` is **exactly 11 chars**, no URL. `Lesson.url` accepts any video URL. Don't mix them up — the API returns `INVALID_YOUTUBE_ID` (400) if you send a full URL where the ID is expected.

### 6.8 Cursor pagination, not page numbers

The mock uses `{ page, pageSize }`. The API uses `{ cursor, limit }` returning `{ items, nextCursor, total? }`. When porting a screen, the pagination logic always changes — don't just rename the field.

---

## 7. Working with Claude Code on a sprint

When you ask Claude to help on a sprint:

- **Tell it which sprint and which PR row.** "Sprint 4, PR 4.2 — wire up the Home screen." Not "do the home screen."
- **Reference the SPEC and plan, not just the sprint file.** Claude has those in context, but a direct pointer ("see SPEC §8.3 for Continue Learning logic") avoids drift.
- **One PR at a time.** Don't ask Claude to do an entire sprint in one go — the diff will be unreviewable.
- **Before merging Claude's work, run §3.3 yourself.** "Trust but verify" — Claude can confidently state work is done when it isn't.

---

## 8. If a sprint slips

It will happen. The fix is mechanical, not dramatic:

1. **Identify what's done, what's in progress, what's not started.** Use the sprint file's acceptance checklist as the ledger.
2. **Move not-started rows into the next sprint file.** Edit that sprint's PR table; update its size estimate.
3. **Close the current sprint with a partial demo** of what does work.
4. **Update `plan.md`** if the slip changes the overall phase timeline.

Do not let a slipping sprint silently extend into the next week. Either close it on time with a descoped scope, or formally extend it with a new exit date written into the sprint file. Hidden slippage is what kills migrations.

---

## 9. Quick reference

| You want to... | Open |
|---|---|
| Understand what an endpoint does | `c:\Users\ushan\Downloads\API_Document (1).md` |
| Understand how an endpoint maps to a screen | `.claude/SPEC.md` §5 |
| Understand the overall plan | `.claude/plan.md` |
| Check a pending decision | `.claude/plan.md` §9 |
| Know what to build today | `sprint-NN-*.md` PR table |
| Know what's done | `sprint-NN-*.md` acceptance checklist |
| Update Claude's project context | `CLAUDE.md` |
