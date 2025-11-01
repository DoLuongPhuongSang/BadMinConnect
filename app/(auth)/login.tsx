// 🔐 Login Screen - User authentication
// Uses unified components and Redux for state management

import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Image } from 'react-native';
import { Button, Input, SafeView, Text } from '@/src/components';
import { Ionicons } from '@expo/vector-icons';
import { loginUser } from '@/src/store/slices/auth.slice';
import { useAppDispatch, useAppSelector } from '@/src/store/hooks';
import { IMAGES } from '@/constants/images';

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('password123');
  const [validationError, setValidationError] = useState('');

  const handleLogin = () => {
    setValidationError('');

    // Validation
    if (!email.trim()) {
      setValidationError('Email không được bỏ trống');
      return;
    }
    if (!password.trim()) {
      setValidationError('Mật khẩu không được bỏ trống');
      return;
    }

    // Dispatch login action
    dispatch(loginUser({ email, password }));

    // Simulate navigation (Redux will handle auth state)
    setTimeout(() => {
      router.replace('/(tabs)');
    }, 1000);
  };

  return (
    <SafeView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo Section */}
        <View style={styles.logoContainer}>
          <Image
            source={IMAGES.appLogo}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text variant="h1" style={styles.title}>
            BadMinConnect
          </Text>
          <Text variant="body" color="#666" style={styles.subtitle}>
            Tìm kiếm đối và sân cầu lông dễ dàng
          </Text>
        </View>

        {/* Form Section */}
        <View style={styles.formContainer}>
          {/* Error Message */}
          {(validationError || error) && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={20} color="#FF6B6B" />
              <Text style={styles.errorText}>
                {validationError || error || ''}
              </Text>
            </View>
          )}

          {/* Email Input */}
          <Input
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            leftIcon="mail"
            keyboardType="email-address"
          />

          {/* Password Input */}
          <Input
            label="Mật khẩu"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            leftIcon="lock-closed"
            secureTextEntry
          />

          {/* Login Button */}
          <Button
            title={isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            onPress={handleLogin}
            loading={isLoading}
            style={styles.loginButton}
          />

          {/* Forgot Password */}
          <Button
            title="Quên mật khẩu?"
            variant="ghost"
            onPress={() => router.push('/(auth)/forgot-password')}
          />
        </View>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Hoặc</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Social Login */}
        <View style={styles.socialContainer}>
          <Button
            title="Đăng nhập với Google"
            variant="outline"
            leftIcon="logo-google"
            onPress={() => console.log('Google login')}
          />
          <Button
            title="Đăng nhập với Facebook"
            variant="outline"
            leftIcon="logo-facebook"
            onPress={() => console.log('Facebook login')}
          />
        </View>

        {/* Sign Up Link */}
        <View style={styles.signupContainer}>
          <Text color="#666">Chưa có tài khoản? </Text>
          <Button
            title="Đăng ký"
            variant="ghost"
            onPress={() => router.push('/(auth)/register')}
          />
        </View>
      </ScrollView>
    </SafeView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoImage: {
    width: 120,
    height: 120,
    marginBottom: 16,
  },
  title: {
    marginTop: 8,
    marginBottom: 8,
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A202C',
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 16,
  },
  formContainer: {
    marginBottom: 24,
  },
  errorBox: {
    flexDirection: 'row',
    backgroundColor: '#FFE5E5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  errorText: {
    marginLeft: 8,
    color: '#FF6B6B',
    fontSize: 14,
    flex: 1,
  },
  loginButton: {
    marginTop: 20,
    marginBottom: 12,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  dividerText: {
    marginHorizontal: 12,
    color: '#999',
    fontSize: 14,
  },
  socialContainer: {
    gap: 12,
    marginBottom: 24,
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
  },
});
