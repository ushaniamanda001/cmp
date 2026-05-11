import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '@screens/Home';
import CatalogScreen from '@screens/Catalog';
import MyCoursesScreen from '@screens/MyCourses';
import NotificationsScreen from '@screens/Notifications';
import ProfileScreen from '@screens/Profile';
import Tabbar from '@components/Tabbar';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

const AppTabs = (): JSX.Element => (
  <Tab.Navigator
    screenOptions={{ headerShown: false }}
    tabBar={(props) => <Tabbar {...props} badges={{ Notifications: 3 }} />}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Catalog" component={CatalogScreen} />
    <Tab.Screen name="MyCourses" component={MyCoursesScreen} />
    <Tab.Screen name="Notifications" component={NotificationsScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

export default AppTabs;
