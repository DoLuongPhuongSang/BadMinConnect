// 🚪 Auth Gate Component - Route protection and authentication flow
// Checks Redux auth state and routes to appropriate screens

import { useAppSelector } from '@/src/store/hooks';
import { COLORS } from '@/src/styles';
import { useRootNavigationState, useRouter, useSegments } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

interface AuthGateProps {
  children: React.ReactNode;
}

export const AuthGate: React.FC<AuthGateProps> = ({ children }) => {
  const router = useRouter();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();

  // Get auth state from Redux
  const { token, isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  // Check if we're in auth group
  const inAuthGroup = segments[0] === '(auth)';

  useEffect(() => {
    // Don't do anything while router is not ready
    if (!rootNavigationState?.key) return;

    // Don't do anything while auth is loading
    if (isLoading) return;

    // If user is authenticated and in auth flow, redirect to main app
    if (isAuthenticated && token && inAuthGroup) {
      console.log('🔐 AuthGate: User authenticated, redirecting to main app');
      router.replace('/(tabs)/index');
      return;
    }

    // If user is not authenticated and not in auth flow, redirect to login
    if (!isAuthenticated && !token && !inAuthGroup) {
      console.log('🔐 AuthGate: User not authenticated, redirecting to login');
      router.replace('/(auth)/login');
      return;
    }

    // User is authenticated and in main app, or not authenticated and in auth flow
    // This is the correct state, no redirect needed
    console.log('🔐 AuthGate: User in correct flow', {
      authenticated: isAuthenticated,
      hasToken: !!token,
      inAuthGroup,
    });

  }, [isAuthenticated, token, inAuthGroup, isLoading, router, rootNavigationState?.key]);

  // Show loading while checking auth state or router is not ready
  if (isLoading || !rootNavigationState?.key) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: COLORS.background,
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // Render children (the app) once auth check is complete
  return <>{children}</>;
};

// Loading screen component for auth checks
export const AuthLoadingScreen = () => (
  <View
    style={{
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: COLORS.background,
    }}
  >
    <ActivityIndicator size="large" color={COLORS.primary} />
  </View>
);

export default AuthGate;
