export type UserRole = 'super_admin' | 'admin' | 'student';

export type UserStatus = 'approved' | 'suspended' | 'pending_approval' | 'rejected';

export type UserStats = {
  enrolled: number;
  completed: number;
  hours: number;
  streak: number;
};

export type User = {
  uid: string;
  firstName: string;
  lastName: string;
  name: string; // derived = firstName + ' ' + lastName
  email: string;
  role: UserRole;
  // Full set of roles for dual-role users (e.g. promoted students). RootNavigator
  // gates on this array, not the single `role`. SPEC §7.4.
  roles: UserRole[];
  status: UserStatus;
  mustChangePassword: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  joined: string;
  city: string;
  stats: UserStats;
  profilePhotoUrl: string | null;
};
