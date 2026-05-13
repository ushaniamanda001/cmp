import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AppTabs from './AppTabs';
import CourseDetailScreen from '@screens/CourseDetail';
import LessonPlayerScreen from '@screens/LessonPlayer';
import SearchScreen from '@screens/Search';
import SettingsScreen from '@screens/Settings';
import CertificatesScreen from '@screens/Certificates';
import EditProfileScreen from '@screens/EditProfile';
import ChangePasswordScreen from '@screens/ChangePassword';
import { CoursePreviewScreen } from '@screens/Admin';
import type { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

const AppStack = (): JSX.Element => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Tabs" component={AppTabs} />
    <Stack.Screen name="CourseDetail" component={CourseDetailScreen} />
    <Stack.Screen name="LessonPlayer" component={LessonPlayerScreen} options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="Search" component={SearchScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="Certificates" component={CertificatesScreen} />
    <Stack.Screen name="CoursePreview" component={CoursePreviewScreen} />
    <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
  </Stack.Navigator>
);

export default AppStack;
