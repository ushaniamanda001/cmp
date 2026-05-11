import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider, useAuth } from './authContext';
import AuthStack from './AuthStack';
import AppStack from './AppStack';

const Root = (): JSX.Element => {
  const { signedIn } = useAuth();
  return signedIn ? <AppStack /> : <AuthStack />;
};

const RootNavigator = (): JSX.Element => (
  <AuthProvider>
    <NavigationContainer>
      <Root />
    </NavigationContainer>
  </AuthProvider>
);

export default RootNavigator;
