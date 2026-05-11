export type UserStats = {
  enrolled: number;
  completed: number;
  hours: number;
  streak: number;
};

export type User = {
  name: string;
  email: string;
  joined: string;
  city: string;
  stats: UserStats;
};
