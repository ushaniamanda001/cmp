import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  AdminDashboardScreen,
  PendingRegistrationsScreen,
  EnrollmentRequestsScreen,
  StudentsListScreen,
  StudentDetailScreen,
  CoursesListScreen,
  CourseEditorScreen,
  CoursePreviewScreen,
} from '@screens/Admin';
import type { AdminStackParamList } from './types';

const Stack = createNativeStackNavigator<AdminStackParamList>();

const AdminStack = (): JSX.Element => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Dashboard" component={AdminDashboardScreen} />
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

export default AdminStack;
