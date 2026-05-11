export type CourseKind = 'math' | 'sci' | 'lit' | 'soc' | 'code' | 'biz';

export type LessonStatus = 'done' | 'active' | 'todo';

export type Lesson = {
  id: string;
  title: string;
  time: string;
  status: LessonStatus;
  lessonNum?: number;
};

export type SyllabusSection = {
  id: string;
  title: string;
  lessons: Lesson[];
};

export type Course = {
  id: string;
  kind: CourseKind;
  emblem: string;
  tag: string;
  title: string;
  short: string;
  instructor: string;
  rating: number;
  students: string;
  time: string;
  lessons: string;
  progress: number;
  description: string;
  syllabus?: SyllabusSection[];
};
