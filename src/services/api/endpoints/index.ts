// Per-endpoint groups. Sprint 2 ships auth + me; other groups land sprint-by-sprint.
//   auth.ts          — Sprint 2 (passwordReset, trackFailure, logout)
//   me.ts            — Sprint 2 (get/patch/changePassword), extended in Sprint 4
//   courses.ts       — Sprint 3 (list, get) and Sprint 7 (lifecycle)
//   enrollments.ts   — Sprint 5
//   progress.ts      — Sprints 4–5
//   attachments.ts   — Sprints 5, 7
//   registrations.ts — Sprint 6
//   users.ts         — Sprint 6
//   superAdmin.ts    — Sprint 8
//   auditLog.ts      — Sprint 8

export * as auth from './auth';
export * as me from './me';
export type { ApiUser, PatchMeBody } from './me';
export type { TrackFailureResponse, RegisterInput, RegisterResponse } from './auth';
