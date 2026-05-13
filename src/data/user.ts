import type { User } from '@models/user';

export const USER: User = {
  uid: 'u_learner_demo',
  firstName: 'Anjali',
  lastName: 'Silva',
  name: 'Anjali Silva',
  email: 'anjali.silva@futurecx.com',
  role: 'student',
  roles: ['student'],
  status: 'approved',
  mustChangePassword: false,
  createdAt: '2025-03-12T08:00:00.000Z',
  lastLoginAt: null,
  joined: 'Joined March 2025',
  city: 'Colombo, Sri Lanka',
  stats: { enrolled: 4, completed: 6, hours: 38, streak: 5 },
  profilePhotoUrl: null,
};
