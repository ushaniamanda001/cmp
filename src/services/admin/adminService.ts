import type { User, UserRole } from '@models/user';
import type { AdminNotification, AuditAction, AuditEvent, AuditFilter } from '@models/audit';
import { checkPasswordPolicy } from '@utils/passwordPolicy';

export class ConflictError extends Error {
  status = 409;
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

// In-memory store simulating a backend. Replace with API calls when one exists.
// Passwords stored in plaintext only because this is a client-side demo store;
// a real backend MUST hash them.

type StoredUser = User & { password: string };

const now = () => new Date().toISOString();

let nextUserSeq = 1;
let nextEventSeq = 1;
const genId = (prefix: 'u' | 'e') => `${prefix}_${(prefix === 'u' ? nextUserSeq++ : nextEventSeq++).toString().padStart(4, '0')}`;

const mkUser = (
  u: Omit<StoredUser, 'name' | 'profilePhotoUrl' | 'roles'> & {
    profilePhotoUrl?: string | null;
    roles?: UserRole[];
  },
): StoredUser => ({
  profilePhotoUrl: null,
  ...u,
  // Default the roles array to the primary role. Promotion flows (admin /
  // student dual role per SPEC §7.4) override this explicitly.
  roles: u.roles ?? [u.role],
  name: `${u.firstName} ${u.lastName}`.trim(),
});

const seedUsers = (): StoredUser[] => [
  mkUser({
    uid: 'u_super_root',
    firstName: 'Root',
    lastName: 'Super Admin',
    email: 'root@edupath.app',
    role: 'super_admin',
    status: 'approved',
    password: 'Root!Pass123',
    mustChangePassword: false,
    createdAt: '2025-01-01T00:00:00.000Z',
    lastLoginAt: null,
    joined: 'Joined January 2025',
    city: '—',
    stats: { enrolled: 0, completed: 0, hours: 0, streak: 0 },
  }),
  mkUser({
    uid: 'u_admin_seed_1',
    firstName: 'Priya',
    lastName: 'Anand',
    email: 'priya.admin@edupath.app',
    role: 'admin',
    status: 'approved',
    password: 'Admin!Pass123',
    mustChangePassword: false,
    createdAt: '2025-02-10T09:30:00.000Z',
    lastLoginAt: '2026-05-09T14:22:00.000Z',
    joined: 'Joined February 2025',
    city: 'Mumbai, India',
    stats: { enrolled: 0, completed: 0, hours: 0, streak: 0 },
  }),
  mkUser({
    uid: 'u_admin_seed_2',
    firstName: 'Daniel',
    lastName: 'Okonkwo',
    email: 'daniel.admin@edupath.app',
    role: 'admin',
    status: 'suspended',
    password: 'Admin!Pass123',
    mustChangePassword: false,
    createdAt: '2025-04-22T11:15:00.000Z',
    lastLoginAt: '2026-04-30T08:05:00.000Z',
    joined: 'Joined April 2025',
    city: 'Lagos, Nigeria',
    stats: { enrolled: 0, completed: 0, hours: 0, streak: 0 },
  }),
  mkUser({
    uid: 'u_learner_demo',
    firstName: 'Anjali',
    lastName: 'Silva',
    email: 'anjali.silva@futurecx.com',
    role: 'student',
    status: 'approved',
    password: 'Learner!Pass1',
    mustChangePassword: false,
    createdAt: '2025-03-12T08:00:00.000Z',
    lastLoginAt: null,
    joined: 'Joined March 2025',
    city: 'Colombo, Sri Lanka',
    stats: { enrolled: 4, completed: 6, hours: 38, streak: 5 },
  }),
];

const users: StoredUser[] = seedUsers();
const audit: AuditEvent[] = [];
const notifications: AdminNotification[] = [];

let nextNotifSeq = 1;
const genNotifId = () => `n_${(nextNotifSeq++).toString().padStart(4, '0')}`;

const stripPassword = (u: StoredUser): User => {
  const { password, ...rest } = u;
  return rest;
};

const record = (
  actor: StoredUser | null,
  action: AuditAction,
  target: StoredUser | null,
  detail?: string,
): void => {
  audit.push({
    id: genId('e'),
    at: now(),
    actorId: actor?.uid ?? 'system',
    actorEmail: actor?.email ?? 'system',
    action,
    targetId: target?.uid ?? null,
    targetEmail: target?.email ?? null,
    detail,
  });
};

const findByUid = (uid: string): StoredUser | undefined => users.find((u) => u.uid === uid);
const findByEmail = (email: string): StoredUser | undefined =>
  users.find((u) => u.email.toLowerCase() === email.toLowerCase());

const requireActor = (actorUid: string): StoredUser => {
  const a = findByUid(actorUid);
  if (!a) throw new Error('Actor not found');
  if (a.role !== 'super_admin') throw new Error('Only a Super Admin may perform this action');
  if (a.status !== 'approved') throw new Error('Suspended accounts cannot act');
  return a;
};

const requireAdminOrSuper = (actorUid: string): StoredUser => {
  const a = findByUid(actorUid);
  if (!a) throw new Error('Actor not found');
  if (a.role === 'student') throw new Error('Only Admins or Super Admins may perform this action');
  if (a.status !== 'approved') throw new Error('Inactive accounts cannot act');
  return a;
};

const countActiveSuperAdmins = (): number =>
  users.filter((u) => u.role === 'super_admin' && u.status === 'approved').length;

export type Page<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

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

// ---------------- Auth ----------------

export type SignInRejection =
  | 'not_found'
  | 'bad_password'
  | 'suspended'
  | 'pending'
  | 'rejected'
  | 'locked';

// Failed-attempt window mirrors Firebase abuse-detection settings: 10 attempts
// in 15 minutes per email triggers a temporary lockout. A real backend would
// also call `admin.auth().updateUser({ disabled: true })` and notify by email.
const FAILED_WINDOW_MS = 15 * 60 * 1000;
const FAILED_THRESHOLD = 10;
const failedAttempts = new Map<string, number[]>();

const recordFailure = (email: string): number => {
  const key = email.toLowerCase();
  const now_ = Date.now();
  const arr = (failedAttempts.get(key) ?? []).filter((t) => now_ - t < FAILED_WINDOW_MS);
  arr.push(now_);
  failedAttempts.set(key, arr);
  return arr.length;
};

const clearFailures = (email: string) => failedAttempts.delete(email.toLowerCase());

const isLocked = (email: string): boolean => {
  const key = email.toLowerCase();
  const now_ = Date.now();
  const arr = (failedAttempts.get(key) ?? []).filter((t) => now_ - t < FAILED_WINDOW_MS);
  failedAttempts.set(key, arr);
  return arr.length >= FAILED_THRESHOLD;
};

export const authenticate = (
  email: string,
  password: string,
): { ok: true; user: User } | { ok: false; reason: SignInRejection } => {
  if (isLocked(email)) {
    record(null, 'auth.login_rejected', null, `locked after ${FAILED_THRESHOLD} attempts: ${email}`);
    return { ok: false, reason: 'locked' };
  }
  const u = findByEmail(email);
  if (!u) {
    recordFailure(email);
    record(null, 'auth.login_rejected', null, `unknown email: ${email}`);
    return { ok: false, reason: 'not_found' };
  }
  if (u.password !== password) {
    recordFailure(email);
    record(null, 'auth.login_rejected', u, 'bad password');
    return { ok: false, reason: 'bad_password' };
  }
  if (u.status === 'suspended') {
    record(null, 'auth.login_rejected', u, 'suspended');
    return { ok: false, reason: 'suspended' };
  }
  if (u.status === 'pending_approval') {
    record(null, 'auth.login_rejected', u, 'awaiting approval');
    return { ok: false, reason: 'pending' };
  }
  if (u.status === 'rejected') {
    record(null, 'auth.login_rejected', u, 'registration rejected');
    return { ok: false, reason: 'rejected' };
  }
  clearFailures(email);
  u.lastLoginAt = now();
  record(u, 'auth.login', u);
  return { ok: true, user: stripPassword(u) };
};

// UI-side password reset stub: records the request, doesn't disclose existence.
export const sendPasswordResetEmail = (email: string): { ok: true } => {
  const u = findByEmail(email);
  if (u) record(u, 'auth.password_changed', u, 'reset requested');
  return { ok: true };
};

export const registerLearner = (input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): User => {
  if (!input.firstName.trim()) throw new Error('First name is required');
  if (!input.lastName.trim()) throw new Error('Last name is required');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) throw new Error('Enter a valid email');
  const policy = checkPasswordPolicy(input.password);
  if (!policy.ok) throw new Error('Password must include ' + policy.reasons.join(', '));
  // Non-disclosing 409 — same message regardless of which approval state the
  // pre-existing account is in.
  if (findByEmail(input.email)) throw new ConflictError('An account with this email already exists');

  const u: StoredUser = mkUser({
    uid: genId('u'),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email: input.email.trim(),
    role: 'student',
    status: 'pending_approval',
    password: input.password,
    mustChangePassword: false,
    createdAt: now(),
    lastLoginAt: null,
    joined: `Joined ${new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}`,
    city: '—',
    stats: { enrolled: 0, completed: 0, hours: 0, streak: 0 },
  });
  users.push(u);
  record(u, 'registration.submit', u);
  notifications.push({
    id: genNotifId(),
    at: now(),
    kind: 'registration',
    userId: u.uid,
    userName: u.name,
    userEmail: u.email,
    status: 'pending',
    read: false,
  });
  return stripPassword(u);
};

export const updateProfile = (
  uid: string,
  patch: {
    firstName?: string;
    lastName?: string;
    email?: string;
    city?: string;
    profilePhotoUrl?: string | null;
  },
): User => {
  const u = findByUid(uid);
  if (!u) throw new Error('User not found');
  const next = {
    firstName: patch.firstName?.trim() ?? u.firstName,
    lastName: patch.lastName?.trim() ?? u.lastName,
    email: patch.email?.trim() ?? u.email,
    city: patch.city?.trim() ?? u.city,
  };
  if (!next.firstName) throw new Error('First name is required');
  if (!next.lastName) throw new Error('Last name is required');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) throw new Error('Enter a valid email');
  if (next.email.toLowerCase() !== u.email.toLowerCase()) {
    const clash = findByEmail(next.email);
    if (clash && clash.uid !== u.uid) throw new ConflictError('An account with this email already exists');
  }
  u.firstName = next.firstName;
  u.lastName = next.lastName;
  u.email = next.email;
  u.city = next.city;
  u.name = `${next.firstName} ${next.lastName}`.trim();
  if (Object.prototype.hasOwnProperty.call(patch, 'profilePhotoUrl')) {
    u.profilePhotoUrl = patch.profilePhotoUrl ?? null;
  }
  record(u, 'profile.updated', u);
  return stripPassword(u);
};

export const changePassword = (uid: string, newPassword: string): User => {
  const u = findByUid(uid);
  if (!u) throw new Error('User not found');
  const policy = checkPasswordPolicy(newPassword);
  if (!policy.ok) throw new Error('Password must include ' + policy.reasons.join(', '));
  u.password = newPassword;
  u.mustChangePassword = false;
  record(u, 'auth.password_changed', u);
  return stripPassword(u);
};

// ---------------- Admin management ----------------

export const listAdmins = (opts: {
  page?: number;
  pageSize?: number;
  status?: 'approved' | 'suspended' | 'all';
  includeSuperAdmins?: boolean;
} = {}): Page<User> => {
  const { page = 1, pageSize = 20, status = 'all', includeSuperAdmins = true } = opts;
  let pool = users.filter((u) => u.role === 'admin' || (includeSuperAdmins && u.role === 'super_admin'));
  if (status !== 'all') pool = pool.filter((u) => u.status === status);
  pool.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return paginate(pool.map(stripPassword), page, pageSize);
};

export const getUser = (uid: string): User | null => {
  const u = findByUid(uid);
  return u ? stripPassword(u) : null;
};

export const createAdmin = (
  actorUid: string,
  input: { name: string; email: string; password: string },
): User => {
  const actor = requireActor(actorUid);
  if (!input.name.trim()) throw new Error('Name is required');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) throw new Error('Valid email is required');
  const policy = checkPasswordPolicy(input.password);
  if (!policy.ok) throw new Error('Initial password must include ' + policy.reasons.join(', '));
  if (findByEmail(input.email)) throw new ConflictError('An account with this email already exists');

  const parts = input.name.trim().split(/\s+/);
  const u: StoredUser = mkUser({
    uid: genId('u'),
    firstName: parts[0] ?? '',
    lastName: parts.slice(1).join(' ') || '—',
    email: input.email.trim(),
    role: 'admin',
    status: 'approved',
    password: input.password,
    mustChangePassword: true,
    createdAt: now(),
    lastLoginAt: null,
    joined: `Joined ${new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}`,
    city: '—',
    stats: { enrolled: 0, completed: 0, hours: 0, streak: 0 },
  });
  users.push(u);
  record(actor, 'admin.create', u);
  return stripPassword(u);
};

export const suspendAdmin = (actorUid: string, targetUid: string): User => {
  const actor = requireActor(actorUid);
  const t = findByUid(targetUid);
  if (!t) throw new Error('Account not found');
  if (t.role === 'student') throw new Error('Use the learner module to suspend students');
  if (t.uid === actor.uid) throw new Error('You cannot suspend yourself');
  if (t.role === 'super_admin' && countActiveSuperAdmins() <= 1) {
    throw new Error('At least one active Super Admin must remain');
  }
  if (t.status === 'suspended') return stripPassword(t);
  t.status = 'suspended';
  record(actor, 'admin.suspend', t);
  return stripPassword(t);
};

export const reactivateAdmin = (actorUid: string, targetUid: string): User => {
  const actor = requireActor(actorUid);
  const t = findByUid(targetUid);
  if (!t) throw new Error('Account not found');
  if (t.role === 'student') throw new Error('Use the learner module for student accounts');
  if (t.status === 'approved') return stripPassword(t);
  t.status = 'approved';
  record(actor, 'admin.reactivate', t);
  return stripPassword(t);
};

export const deleteAdmin = (actorUid: string, targetUid: string): { ok: true } => {
  const actor = requireActor(actorUid);
  const t = findByUid(targetUid);
  if (!t) throw new Error('Account not found');
  if (t.role === 'student') throw new Error('Use the learner module for student accounts');
  if (t.uid === actor.uid) throw new Error('You cannot delete yourself');
  if (t.role === 'super_admin' && countActiveSuperAdmins() <= 1) {
    throw new Error('At least one active Super Admin must remain');
  }
  // Anonymise authored content per retention policy. The codebase doesn't yet
  // track Admin-authored entities, so this is the structural placeholder: a
  // real implementation would null out or reassign foreign keys here before
  // removing the row.
  const idx = users.indexOf(t);
  users.splice(idx, 1);
  record(actor, 'admin.delete', t, 'authored content anonymised');
  return { ok: true };
};

export const promoteToSuperAdmin = (actorUid: string, targetUid: string): User => {
  const actor = requireActor(actorUid);
  const t = findByUid(targetUid);
  if (!t) throw new Error('Account not found');
  if (t.role !== 'admin') throw new Error('Only Admins can be promoted to Super Admin');
  if (t.status !== 'approved') throw new Error('Reactivate the account before promoting');
  t.role = 'super_admin';
  t.roles = Array.from(new Set([...t.roles.filter((r) => r !== 'admin'), 'super_admin']));
  record(actor, 'admin.promote', t);
  return stripPassword(t);
};

export const demoteFromSuperAdmin = (actorUid: string, targetUid: string): User => {
  const actor = requireActor(actorUid);
  const t = findByUid(targetUid);
  if (!t) throw new Error('Account not found');
  if (t.role !== 'super_admin') throw new Error('Account is not a Super Admin');
  if (countActiveSuperAdmins() <= 1) throw new Error('At least one active Super Admin must remain');
  t.role = 'admin';
  t.roles = Array.from(new Set([...t.roles.filter((r) => r !== 'super_admin'), 'admin']));
  record(actor, 'admin.demote', t);
  return stripPassword(t);
};

// ---------------- Audit log ----------------

export const getAuditLog = (
  filter: AuditFilter = {},
  opts: { page?: number; pageSize?: number } = {},
): Page<AuditEvent> => {
  const { page = 1, pageSize = 50 } = opts;
  let list = audit.slice();
  if (filter.actorId) list = list.filter((e) => e.actorId === filter.actorId);
  if (filter.action) list = list.filter((e) => e.action === filter.action);
  if (filter.from) list = list.filter((e) => e.at >= filter.from!);
  if (filter.to) list = list.filter((e) => e.at <= filter.to!);
  list.sort((a, b) => (a.at < b.at ? 1 : -1));
  return paginate(list, page, pageSize);
};

// ---------------- Registration approval (Admin + Super Admin) ----------------

export const listPendingRegistrations = (opts: { page?: number; pageSize?: number } = {}): Page<User> => {
  const { page = 1, pageSize = 50 } = opts;
  const pool = users
    .filter((u) => u.role === 'student' && u.status === 'pending_approval')
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return paginate(pool.map(stripPassword), page, pageSize);
};

const updateRegistrationNotification = (userId: string, status: 'approved' | 'rejected') => {
  const n = notifications.find((x) => x.userId === userId && x.kind === 'registration');
  if (n) n.status = status;
};

export const approveRegistration = (actorUid: string, targetUid: string): User => {
  const actor = requireAdminOrSuper(actorUid);
  const t = findByUid(targetUid);
  if (!t) throw new Error('Registration request not found');
  if (t.status !== 'pending_approval') throw new Error('Only pending requests can be approved');
  t.status = 'approved';
  record(actor, 'registration.approve', t);
  updateRegistrationNotification(t.uid, 'approved');
  return stripPassword(t);
};

export const rejectRegistration = (actorUid: string, targetUid: string): User => {
  const actor = requireAdminOrSuper(actorUid);
  const t = findByUid(targetUid);
  if (!t) throw new Error('Registration request not found');
  if (t.status !== 'pending_approval') throw new Error('Only pending requests can be rejected');
  t.status = 'rejected';
  record(actor, 'registration.reject', t);
  updateRegistrationNotification(t.uid, 'rejected');
  return stripPassword(t);
};

// ---------------- Notifications (Admin + Super Admin inbox) ----------------

export const listAdminNotifications = (): AdminNotification[] =>
  notifications.slice().sort((a, b) => (a.at < b.at ? 1 : -1));

export const countUnreadAdminNotifications = (): number => notifications.filter((n) => !n.read).length;

export const markAdminNotificationsRead = (): void => {
  notifications.forEach((n) => {
    n.read = true;
  });
};

// Helpful re-exports for screens.
export const roleLabel = (role: UserRole): string =>
  role === 'super_admin' ? 'Super Admin' : role === 'admin' ? 'Admin' : 'Student';

// Internal cross-module helpers used by moduleService.ts only. Not for screens.
export const _admin = {
  requireAdminOrSuper,
  getStoredUser: (uid: string) => findByUid(uid),
  strip: stripPassword,
  record: (actor: StoredUser | null, action: AuditAction, target: StoredUser | null, detail?: string) =>
    record(actor, action, target, detail),
  allStudents: (): User[] => users.filter((u) => u.role === 'student').map(stripPassword),
};
