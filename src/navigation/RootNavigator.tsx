import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider, useAuth } from './authContext';
import AuthStack from './AuthStack';
import AppStack from './AppStack';
import AdminStack from './AdminStack';
import SuperAdminStack from './SuperAdminStack';

const Root = (): JSX.Element => {
  const { currentUser } = useAuth();
  if (!currentUser) return <AuthStack />;
  // No forced first-login change. Per plan.md §9 row 1 (option C), the API
  // does not expose `mustChangePassword`; admins set strong initial passwords
  // and users change voluntarily via the learner ChangePassword screen.
  // Gate on roles[] membership rather than the single `role` so dual-role
  // accounts (e.g. a promoted student) land in the highest-privilege stack
  // they qualify for. SPEC §7.4.
  if (currentUser.roles.includes('super_admin')) return <SuperAdminStack />;
  if (currentUser.roles.includes('admin')) return <AdminStack />;
  return <AppStack />;
};

const RootNavigator = (): JSX.Element => (
  <AuthProvider>
    <NavigationContainer>
      <Root />
    </NavigationContainer>
  </AuthProvider>
);

export default RootNavigator;
