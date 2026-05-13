export type EnrollmentStatus = 'pending' | 'approved' | 'rejected';

export type EnrollmentRequest = {
  id: string;
  learnerId: string;
  learnerName: string;
  learnerEmail: string;
  courseId: string;
  courseTitle: string;
  status: EnrollmentStatus;
  requestedAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
};

export type AdminCourseStatus = 'draft' | 'published';

export type AdminCourse = {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string | null;
  ownerId: string;
  ownerName: string;
  status: AdminCourseStatus;
  enrolledCount: number;
  createdAt: string;
  updatedAt: string;
};
