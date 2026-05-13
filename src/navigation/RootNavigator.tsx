import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider, useAuth } from './authContext';
import AuthStack from './AuthStack';
import AppStack from './AppStack';
import AdminStack from './AdminStack';
import SuperAdminStack from './SuperAdminStack';
import ChangePasswordScreen from '@screens/SuperAdmin/ChangePasswordScreen';

const Root = (): JSX.Element => {
  const { currentUser } = useAuth();
  if (!currentUser) return <AuthStack />;
  if (currentUser.mustChangePassword) return <ChangePasswordScreen />;
  if (currentUser.role === 'super_admin') return <SuperAdminStack />;
  if (currentUser.role === 'admin') return <AdminStack />;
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
