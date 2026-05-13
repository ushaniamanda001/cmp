import type { UserStatus } from '@models/user';

// Friendly labels for the API's UserStatus values. Centralised so all screens
// surface the same vocabulary (e.g. "pending_approval" → "Pending approval",
// not "Pending approval ⏳" in one place and "Awaiting review" in another).

const LABELS: Record<UserStatus, string> = {
  approved:         'Active',
  pending_approval: 'Pending approval',
  rejected:         'Rejected',
  suspended:        'Suspended',
};

export const userStatusLabel = (status: UserStatus): string => LABELS[status];
