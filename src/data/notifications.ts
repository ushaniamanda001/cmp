import type { Notification } from '@models/notification';

export const NOTIFS: Notification[] = [
  { id: 'n1', ico: 'check-circle', tone: 'success', title: 'Enrolment approved · Mathematics Foundations', body: 'You can now access lessons and materials.', when: '12 min ago', read: false },
  { id: 'n2', ico: 'award', tone: 'success', title: '5-day streak earned', body: 'Keep the streak alive — finish one lesson today.', when: '2 h ago', read: false },
  { id: 'n3', ico: 'play-circle', tone: 'info', title: 'New lesson available · Science Essentials', body: 'Lesson 5 — States of Matter is now ready.', when: 'Yesterday', read: false },
  { id: 'n4', ico: 'check-circle', tone: 'success', title: 'Enrolment approved · Science Essentials', body: 'Course unlocked. Lesson 1 is ready.', when: '2 days ago', read: true },
  { id: 'n5', ico: 'clock', tone: 'warning', title: 'Enrolment pending · Reading & Writing', body: 'Your request is awaiting admin approval.', when: '3 days ago', read: true },
  { id: 'n6', ico: 'message-square', tone: 'info', title: 'Reply from Dr. Priya Anand', body: "On 'Question about Lesson 7 worksheet'.", when: '1 week ago', read: true },
];
