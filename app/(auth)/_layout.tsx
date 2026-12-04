// 🔐 Auth Group Layout - Authentication screens
// Contains login, register, forgot password screens

import { Stack } from 'expo-router';
import React from 'react';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
        presentation: 'modal',
        gestureEnabled: false, // Disable swipe back on auth screens
      }}
    >
      <Stack.Screen
        name="login"
        options={{
          title: 'Đăng nhập',
        }}
      />
      <Stack.Screen
        name="register"
        options={{
          title: 'Đăng ký',
        }}
      />
      <Stack.Screen
        name="forgot-password"
        options={{
          title: 'Quên mật khẩu',
        }}
      />
    </Stack>
  );
}
