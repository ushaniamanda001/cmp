export type NotifTone = 'success' | 'info' | 'warning';

export type Notification = {
  id: string;
  ico: string;
  tone: NotifTone;
  title: string;
  body: string;
  when: string;
  read: boolean;
};
