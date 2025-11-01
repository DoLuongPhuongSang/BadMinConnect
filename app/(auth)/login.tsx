// 🔐 Login Screen - User authentication
// Uses unified components and Redux for state management

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/src/components/common/Button';
import { Input } from '@/src/components/common/Input';
import { Text } from '@/src/components/common/Text';
import { SafeView } from '@/src/components/common/SafeView';
import { useAppDispatch, useAppSelector } from '@/src/store/hooks';
import { loginUser, clearError } from '@/src/store/slices/auth.slice';
import { COLORS, SPACING } from '@/src/styles';

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Redux state
  const { isLoading, error } = useAppSelector((state) => state.auth);

  // Local state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Clear errors when component mounts
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Clear errors when inputs change
  useEffect(() => {
    if (emailError && email) setEmailError('');
    if (passwordError && password) setPasswordError('');
  }, [email, password, emailError, passwordError]);

  const validateForm = () => {
    let isValid = true;

    if (!email.trim()) {
      setEmailError('Vui lòng nhập email');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Email không hợp lệ');
      isValid = false;
    }

    if (!password.trim()) {
      setPasswordError('Vui lòng nhập mật khẩu');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Mật khẩu phải có ít nhất 6 ký tự');
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(loginUser({ email, password })).unwrap();
      // Navigation will be handled by AuthGate
    } catch (error: any) {
      // Error is already handled by Redux
      console.error('Login failed:', error);
    }
  };

  const handleGoogleLogin = () => {
    Alert.alert('Thông báo', 'Tính năng đăng nhập bằng Google sẽ được cập nhật sớm!');
  };

  return (
    <SafeView backgroundColor={COLORS.background}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: SPACING.xl,
            paddingVertical: SPACING.xxl,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={{ alignItems: 'center', marginBottom: SPACING.xxl * 2 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: COLORS.primary,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: SPACING.lg,
                shadowColor: COLORS.primary,
                shadowOffset: { width: 0, height: SPACING.shadow },
                shadowOpacity: 0.3,
                shadowRadius: SPACING.lg,
                elevation: SPACING.sm,
              }}
            >
              <Ionicons name="badminton" size={40} color={COLORS.white} />
            </View>

            <Text variant="h1" color="text.primary" style={{ textAlign: 'center', marginBottom: SPACING.sm }}>
              Chào mừng trở lại
            </Text>

            <Text
              variant="body1"
              color="text.secondary"
              style={{ textAlign: 'center' }}
            >
              Đăng nhập để tiếp tục trải nghiệm BadMinConnect
            </Text>
          </View>

          {/* Login Form */}
          <View style={{ gap: SPACING.lg }}>
            {/* Email Input */}
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Nhập email của bạn"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={emailError}
              leftIcon={<Ionicons name="mail-outline" size={20} color={COLORS.text.secondary} />}
            />

            {/* Password Input */}
            <Input
              label="Mật khẩu"
              value={password}
              onChangeText={setPassword}
              placeholder="Nhập mật khẩu"
              secureTextEntry
              error={passwordError}
              leftIcon={<Ionicons name="lock-closed-outline" size={20} color={COLORS.text.secondary} />}
            />

            {/* Error Message */}
            {error && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: COLORS.error + '15',
                  padding: SPACING.md,
                  borderRadius: SPACING.sm,
                  borderWidth: 1,
                  borderColor: COLORS.error + '30',
                }}
              >
                <Ionicons
                  name="alert-circle"
                  size={20}
                  color={COLORS.error}
                  style={{ marginRight: SPACING.sm }}
                />
                <Text variant="body2" color="error" style={{ flex: 1 }}>
                  {error}
                </Text>
              </View>
            )}

            {/* Login Button */}
            <Button
              title="Đăng nhập"
              onPress={handleLogin}
              loading={isLoading}
              style={{ marginTop: SPACING.md }}
            />

            {/* Forgot Password */}
            <View style={{ alignItems: 'center', marginTop: SPACING.md }}>
              <Link href="/(auth)/forgot-password" asChild>
                <TouchableOpacity>
                  <Text variant="body2" color="primary" style={{ textDecorationLine: 'underline' }}>
                    Quên mật khẩu?
                  </Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>

          {/* Divider */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginVertical: SPACING.xl,
            }}
          >
            <View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: COLORS.border,
              }}
            />
            <Text
              variant="caption"
              color="text.secondary"
              style={{ marginHorizontal: SPACING.md }}
            >
              hoặc
            </Text>
            <View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: COLORS.border,
              }}
            />
          </View>

          {/* Google Login */}
          <Button
            title="Tiếp tục với Google"
            onPress={handleGoogleLogin}
            variant="outline"
            leftIcon={<Ionicons name="logo-google" size={20} color={COLORS.text.primary} />}
          />

          {/* Register Link */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: SPACING.xl,
            }}
          >
            <Text variant="body2" color="text.secondary">
              Chưa có tài khoản?{' '}
            </Text>
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity>
                <Text variant="body2" color="primary" style={{ fontWeight: '600' }}>
                  Đăng ký ngay
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeView>
  );
}
