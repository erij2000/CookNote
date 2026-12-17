import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppTabs } from '@/navigation/AppTabs';
import { AuthStack } from '@/navigation/AuthStack';
import type { RootStackParamList } from '@/navigation/types';
import { ProfileModalScreen } from '@/screens/profile/ProfileModalScreen';
import { QRScannerModalScreen } from '@/screens/scanner/QRScannerModalScreen';
import { useAuthStore } from '@/store/useAuthStore';

const RootStack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const isAuthenticated = useAuthStore((s) => s.currentUser !== null);

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <>
            <RootStack.Screen name="Main" component={AppTabs} />
            <RootStack.Screen
              name="ProfileModal"
              component={ProfileModalScreen}
              options={{ presentation: 'modal' }}
            />
            <RootStack.Screen
              name="QRScannerModal"
              component={QRScannerModalScreen}
              options={{ presentation: 'modal' }}
            />
          </>
        ) : (
          <RootStack.Screen name="Auth" component={AuthStack} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
