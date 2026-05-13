import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { Course } from '@models/course';

export type AuthStackParamList = {
  Onboarding: undefined;
  SignIn: undefined;
  Register: undefined;
};

export type AppTabsParamList = {
  Home: undefined;
  Catalog: undefined;
  MyCourses: undefined;
  Notifications: undefined;
  Profile: undefined;
};

export type AppStackParamList = {
  Tabs: NavigatorScreenParams<AppTabsParamList>;
  CourseDetail: { course: Course };
  LessonPlayer: { course: Course };
  Search: undefined;
  Settings: undefined;
  Certificates: undefined;
  CoursePreview: { courseId: string };
  EditProfile: undefined;
  ChangePassword: undefined;
};

export type AdminStackParamList = {
  Dashboard: undefined;
  PendingRegistrations: undefined;
  EnrollmentRequests: undefined;
  StudentsList: undefined;
  StudentDetail: { userId: string };
  CoursesList: { status?: 'draft' | 'published' | 'all' } | undefined;
  CourseEditor: { courseId?: string } | undefined;
  CoursePreview: { courseId: string };
};

export type SuperAdminStackParamList = {
  Dashboard: undefined;
  AdminList: undefined;
  CreateAdmin: undefined;
  AdminDetail: { userId: string };
  AuditLog: undefined;
  PendingRegistrations: undefined;
  EnrollmentRequests: undefined;
  StudentsList: undefined;
  StudentDetail: { userId: string };
  CoursesList: { status?: 'draft' | 'published' | 'all' } | undefined;
  CourseEditor: { courseId?: string } | undefined;
  CoursePreview: { courseId: string };
};

export type AppStackScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<AppStackParamList, T>;

export type AppTabScreenProps<T extends keyof AppTabsParamList> = CompositeScreenProps<
  BottomTabScreenProps<AppTabsParamList, T>,
  NativeStackScreenProps<AppStackParamList>
>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<AuthStackParamList, T>;

export type SuperAdminStackScreenProps<T extends keyof SuperAdminStackParamList> = NativeStackScreenProps<
  SuperAdminStackParamList,
  T
>;

export type AdminStackScreenProps<T extends keyof AdminStackParamList> = NativeStackScreenProps<AdminStackParamList, T>;
