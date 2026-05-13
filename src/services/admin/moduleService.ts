// Admin Module backend (FR-ADMIN-*). Sits next to adminService and reuses its
// in-memory users store via the public `listAdmins` / `getUser` helpers. New
// stores (enrollments, courses) live here because nothing else needs them yet.

import type { User, UserStatus } from '@models/user';
import type { AdminCourse, AdminCourseStatus, EnrollmentRequest, EnrollmentStatus } from '@models/enrollment';
import { _admin, listPendingRegistrations, type Page } from './adminService';

const now = () => new Date().toISOString();

let nextSeq = 1;
const newId = (p: string) => `${p}_${(nextSeq++).toString().padStart(4, '0')}`;

// ---------------- Course store ----------------

const courses: AdminCourse[] = [
  {
    id: 'c_seed_math',
    title: 'Linear Algebra Foundations',
    description: 'A 12-week introduction to linear algebra with weekly problem sets.',
    youtubeUrl: 'https://www.youtube.com/watch?v=fNk_zzaMoSs',
    ownerId: 'u_admin_seed_1',
    ownerName: 'Priya Anand',
    status: 'published',
    enrolledCount: 124,
    createdAt: '2025-02-12T10:00:00.000Z',
    updatedAt: '2026-03-04T09:20:00.000Z',
  },
  {
    id: 'c_seed_eng',
    title: 'Academic Writing Lab',
    description: 'Reading & writing fundamentals for tertiary entry.',
    youtubeUrl: null,
    ownerId: 'u_admin_seed_1',
    ownerName: 'Priya Anand',
    status: 'draft',
    enrolledCount: 0,
    createdAt: '2026-04-01T08:00:00.000Z',
    updatedAt: '2026-04-12T11:30:00.000Z',
  },
];

// ---------------- Enrollment store ----------------

const enrollments: EnrollmentRequest[] = [
  {
    id: 'e_seed_1',
    learnerId: 'u_learner_demo',
    learnerName: 'Anjali Silva',
    learnerEmail: 'anjali.silva@futurecx.com',
    courseId: 'c_seed_math',
    courseTitle: 'Linear Algebra Foundations',
    status: 'pending',
    requestedAt: '2026-05-08T07:14:00.000Z',
    decidedAt: null,
    decidedBy: null,
  },
];

// ---------------- Helpers ----------------

const paginate = <T,>(all: T[], page: number, pageSize: number): Page<T> => {
  const start = (page - 1) * pageSize;
  return {
    items: all.slice(start, start + pageSize),
    page,
    pageSize,
    total: all.length,
    totalPages: Math.max(1, Math.ceil(all.length / pageSize)),
  };
};

// ---------------- Dashboard ----------------

export type DashboardCounts = {
  pendingStudents: number;
  pendingEnrollments: number;
  draftCourses: number;
  publishedCourses: number;
  enrolledStudents: number;
};

export const getDashboardCounts = (): DashboardCounts => ({
  pendingStudents: listPendingRegistrations({ page: 1, pageSize: 1 }).total,
  pendingEnrollments: enrollments.filter((e) => e.status === 'pending').length,
  draftCourses: courses.filter((c) => c.status === 'draft').length,
  publishedCourses: courses.filter((c) => c.status === 'published').length,
  enrolledStudents: courses.reduce((s, c) => s + c.enrolledCount, 0),
});

// ---------------- Student management ----------------

export type StudentFilter = 'all' | UserStatus;

export const listStudents = (opts: {
  page?: number;
  pageSize?: number;
  status?: StudentFilter;
  search?: string;
  courseId?: string;
} = {}): Page<User> => {
  const { page = 1, pageSize = 20, status = 'all', search, courseId } = opts;
  // Pull all users via the admin list isn't right (that's admin-only); but the
  // core service stores the same Users array. Use a dedicated reader.
  let pool = _admin.allStudents();
  if (status !== 'all') pool = pool.filter((u) => u.status === status);
  if (search) {
    const q = search.trim().toLowerCase();
    pool = pool.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    );
  }
  if (courseId) {
    const enrolledIds = new Set(
      enrollments.filter((e) => e.status === 'approved' && e.courseId === courseId).map((e) => e.learnerId),
    );
    pool = pool.filter((u) => enrolledIds.has(u.uid));
  }
  pool = pool.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return paginate(pool, page, pageSize);
};

export const suspendStudent = (actorUid: string, targetUid: string): User => {
  const actor = _admin.requireAdminOrSuper(actorUid);
  const t = _admin.getStoredUser(targetUid);
  if (!t) throw new Error('Student not found');
  if (t.role !== 'student') throw new Error('Use the admin module to suspend administrators');
  if (t.status === 'suspended') return _admin.strip(t);
  t.status = 'suspended';
  _admin.record(actor, 'admin.suspend', t, 'student suspended');
  return _admin.strip(t);
};

export const reactivateStudent = (actorUid: string, targetUid: string): User => {
  const actor = _admin.requireAdminOrSuper(actorUid);
  const t = _admin.getStoredUser(targetUid);
  if (!t) throw new Error('Student not found');
  if (t.role !== 'student') throw new Error('Use the admin module for administrators');
  if (t.status === 'approved') return _admin.strip(t);
  if (t.status !== 'suspended') throw new Error('Only suspended accounts can be reactivated here');
  t.status = 'approved';
  _admin.record(actor, 'admin.reactivate', t, 'student reactivated');
  return _admin.strip(t);
};

// ---------------- Enrollments ----------------

export const listEnrollments = (opts: { status?: EnrollmentStatus | 'all'; page?: number; pageSize?: number } = {}): Page<EnrollmentRequest> => {
  const { page = 1, pageSize = 50, status = 'pending' } = opts;
  let pool = enrollments.slice();
  if (status !== 'all') pool = pool.filter((e) => e.status === status);
  pool.sort((a, b) => (a.requestedAt < b.requestedAt ? 1 : -1));
  return paginate(pool, page, pageSize);
};

export const decideEnrollment = (
  actorUid: string,
  enrollmentId: string,
  decision: 'approve' | 'reject',
): EnrollmentRequest => {
  const actor = _admin.requireAdminOrSuper(actorUid);
  const e = enrollments.find((x) => x.id === enrollmentId);
  if (!e) throw new Error('Enrollment request not found');
  if (e.status !== 'pending') throw new Error('Only pending requests can be decided');
  e.status = decision === 'approve' ? 'approved' : 'rejected';
  e.decidedAt = now();
  e.decidedBy = actor.uid;
  if (decision === 'approve') {
    const c = courses.find((cc) => cc.id === e.courseId);
    if (c) c.enrolledCount += 1;
  }
  _admin.record(
    actor,
    decision === 'approve' ? 'registration.approve' : 'registration.reject',
    _admin.getStoredUser(e.learnerId) ?? null,
    `enrollment ${decision}d for course "${e.courseTitle}"`,
  );
  return e;
};

// ---------------- Courses ----------------

export const listCourses = (opts: { status?: AdminCourseStatus | 'all'; search?: string; page?: number; pageSize?: number } = {}): Page<AdminCourse> => {
  const { page = 1, pageSize = 20, status = 'all', search } = opts;
  let pool = courses.slice();
  if (status !== 'all') pool = pool.filter((c) => c.status === status);
  if (search) {
    const q = search.trim().toLowerCase();
    pool = pool.filter((c) => c.title.toLowerCase().includes(q));
  }
  pool.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  return paginate(pool, page, pageSize);
};

export const getCourse = (id: string): AdminCourse | null =>
  courses.find((c) => c.id === id) ?? null;

export const upsertCourse = (
  actorUid: string,
  input: { id?: string; title: string; description: string; status: AdminCourseStatus; youtubeUrl?: string | null },
): AdminCourse => {
  const actor = _admin.requireAdminOrSuper(actorUid);
  if (!input.title.trim()) throw new Error('Title is required');
  const normalisedYoutube = (input.youtubeUrl ?? '').trim() || null;
  if (input.id) {
    const existing = courses.find((c) => c.id === input.id);
    if (!existing) throw new Error('Course not found');
    existing.title = input.title.trim();
    existing.description = input.description.trim();
    existing.youtubeUrl = normalisedYoutube;
    existing.status = input.status;
    existing.updatedAt = now();
    return existing;
  }
  const c: AdminCourse = {
    id: newId('c'),
    title: input.title.trim(),
    description: input.description.trim(),
    youtubeUrl: normalisedYoutube,
    ownerId: actor.uid,
    ownerName: actor.name,
    status: input.status,
    enrolledCount: 0,
    createdAt: now(),
    updatedAt: now(),
  };
  courses.push(c);
  return c;
};

export const publishCourse = (actorUid: string, courseId: string): AdminCourse => {
  _admin.requireAdminOrSuper(actorUid);
  const c = courses.find((x) => x.id === courseId);
  if (!c) throw new Error('Course not found');
  c.status = 'published';
  c.updatedAt = now();
  return c;
};

export const unpublishCourse = (actorUid: string, courseId: string): AdminCourse => {
  _admin.requireAdminOrSuper(actorUid);
  const c = courses.find((x) => x.id === courseId);
  if (!c) throw new Error('Course not found');
  c.status = 'draft';
  c.updatedAt = now();
  return c;
};
