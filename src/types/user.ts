export type UserRole = 'super_admin' | 'admin' | 'learner';

export type UserStatus = 'active' | 'suspended' | 'pending' | 'rejected';

export type UserStats = {
  enrolled: number;
  completed: number;
  hours: number;
  streak: number;
};

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  name: string; // derived = firstName + ' ' + lastName
  email: string;
  role: UserRole;
  status: UserStatus;
  mustChangePassword: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  joined: string;
  city: string;
  stats: UserStats;
  avatarUri: string | null;
};
