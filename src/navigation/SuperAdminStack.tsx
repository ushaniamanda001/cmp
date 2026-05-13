import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  SuperAdminDashboardScreen,
  AdminListScreen,
  CreateAdminScreen,
  AdminDetailScreen,
  AuditLogScreen,
} from '@screens/SuperAdmin';
import {
  PendingRegistrationsScreen,
  EnrollmentRequestsScreen,
  StudentsListScreen,
  StudentDetailScreen,
  CoursesListScreen,
  CourseEditorScreen,
  CoursePreviewScreen,
} from '@screens/Admin';
import type { SuperAdminStackParamList } from './types';

const Stack = createNativeStackNavigator<SuperAdminStackParamList>();

const SuperAdminStack = (): JSX.Element => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Dashboard" component={SuperAdminDashboardScreen} />
    <Stack.Screen name="AdminList" component={AdminListScreen} />
    <Stack.Screen name="CreateAdmin" component={CreateAdminScreen} />
    <Stack.Screen name="AdminDetail" component={AdminDetailScreen} />
    <Stack.Screen name="AuditLog" component={AuditLogScreen} />
    <Stack.Screen name="PendingRegistrations">
      {(props) => <PendingRegistrationsScreen onBack={props.navigation.goBack} />}
    </Stack.Screen>
    <Stack.Screen name="EnrollmentRequests" component={EnrollmentRequestsScreen} />
    <Stack.Screen name="StudentsList" component={StudentsListScreen} />
    <Stack.Screen name="StudentDetail" component={StudentDetailScreen} />
    <Stack.Screen name="CoursesList" component={CoursesListScreen} />
    <Stack.Screen name="CourseEditor" component={CourseEditorScreen} />
    <Stack.Screen name="CoursePreview" component={CoursePreviewScreen} />
  </Stack.Navigator>
);

export default SuperAdminStack;
