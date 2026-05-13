// Course hierarchy. SPEC §4.2 path A — the frontend now matches the API's
// 4-level shape: Course → Semester → Subject → Lesson. The `Subject` is the
// unit of progress tracking and the YouTube anchor; `Lesson` is an individual
// video inside a Subject.
//
// Presentational and placeholder fields on `Course` (kind, emblem, tag, short,
// instructor, rating, students, time, lessons-label, progress) are NOT in the
// API per SPEC §4.2 GAP list. They stay required here so the mock seed and
// existing card/row components keep rendering during the migration; Sprint 3.3
// (Catalog wiring) will introduce defaults when the API path goes live.

export type CourseKind = 'math' | 'sci' | 'lit' | 'soc' | 'code' | 'biz';
export type LessonStatus = 'done' | 'active' | 'todo';

// Bottom of the hierarchy — individual video inside a Subject. New in Sprint 3.
export type Lesson = {
  id: string;
  title: string;
  url?: string;
  durationSec?: number;
  order?: number;
};

// The progress unit. Carries the 11-char `youtubeVideoId` per SPEC §4.2 / CLAUDE.md §6.7.
// `time` / `status` / `lessonNum` are transitional UI hints kept on the mock seed until
// `GET /me/progress/courses/:id` wires in (Sprint 4–5).
export type Subject = {
  id: string;
  title: string;
  youtubeVideoId?: string;
  description?: string;
  order?: number;
  lessons?: Lesson[];

  time?: string;
  status?: LessonStatus;
  lessonNum?: number;
};

// Replaces the pre-Sprint-3 `SyllabusSection`.
export type Semester = {
  id: string;
  title: string;
  order?: number;
  subjects: Subject[];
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
  semesters?: Semester[];
};
