export type AuditAction =
  | 'admin.create'
  | 'admin.suspend'
  | 'admin.reactivate'
  | 'admin.delete'
  | 'admin.promote'
  | 'admin.demote'
  | 'auth.login'
  | 'auth.login_rejected'
  | 'auth.password_changed'
  | 'profile.updated'
  | 'registration.submit'
  | 'registration.approve'
  | 'registration.reject';

export type AdminNotification = {
  id: string;
  at: string;
  kind: 'registration';
  userId: string;
  userName: string;
  userEmail: string;
  status: 'pending' | 'approved' | 'rejected';
  read: boolean;
};

export type AuditEvent = {
  id: string;
  at: string;
  actorId: string;
  actorEmail: string;
  action: AuditAction;
  targetId: string | null;
  targetEmail: string | null;
  detail?: string;
};

export type AuditFilter = {
  actorId?: string;
  action?: AuditAction;
  from?: string;
  to?: string;
};
