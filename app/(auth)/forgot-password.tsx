// 🔑 Forgot Password Screen - Password reset request
// Uses unified components

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/src/components/common/Button';
import { Input } from '@/src/components/common/Input';
import { Text } from '@/src/components/common/Text';
import { SafeView } from '@/src/components/common/SafeView';
import { COLORS, SPACING } from '@/src/styles';

export default function ForgotPasswordScreen() {
  // Local state
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Clear errors when inputs change
  useEffect(() => {
    if (emailError && email) setEmailError('');
  }, [email, emailError]);

  const validateForm = () => {
    let isValid = true;

    if (!email.trim()) {
      setEmailError('Vui lòng nhập email');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Email không hợp lệ');
      isValid = false;
    }

    return isValid;
  };

  const handleResetPassword = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // TODO: Call password reset API
      // await authService.forgotPassword({ email });

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      setIsSuccess(true);
      Alert.alert(
        'Thành công',
        'Chúng tôi đã gửi email hướng dẫn đặt lại mật khẩu đến địa chỉ email của bạn.',
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      Alert.alert(
        'Lỗi',
        error?.message || 'Không thể gửi email đặt lại mật khẩu. Vui lòng thử lại.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <SafeView backgroundColor={COLORS.background}>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: SPACING.xl,
          }}
        >
          <View
            style={{
              width: 100,
              height: 100,
              borderRadius: 50,
              backgroundColor: COLORS.success,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: SPACING.xl,
              shadowColor: COLORS.success,
              shadowOffset: { width: 0, height: SPACING.shadow },
              shadowOpacity: 0.3,
              shadowRadius: SPACING.lg,
              elevation: SPACING.sm,
            }}
          >
            <Ionicons name="checkmark" size={50} color={COLORS.white} />
          </View>

          <Text
            variant="h1"
            color="text.primary"
            style={{ textAlign: 'center', marginBottom: SPACING.md }}
          >
            Email đã được gửi!
          </Text>

          <Text
            variant="body1"
            color="text.secondary"
            style={{ textAlign: 'center', marginBottom: SPACING.xl }}
          >
            Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu đến email của bạn. Vui lòng kiểm tra hộp thư đến và làm theo hướng dẫn.
          </Text>

          <Button
            title="Quay lại đăng nhập"
            onPress={() => {
              setIsSuccess(false);
              setEmail('');
            }}
          />

          <View style={{ marginTop: SPACING.lg, alignItems: 'center' }}>
            <Text variant="body2" color="text.secondary" style={{ marginBottom: SPACING.sm }}>
              Không nhận được email?
            </Text>
            <TouchableOpacity onPress={handleResetPassword}>
              <Text variant="body2" color="primary" style={{ fontWeight: '600' }}>
                Gửi lại email
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeView>
    );
  }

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
                backgroundColor: COLORS.warning,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: SPACING.lg,
                shadowColor: COLORS.warning,
                shadowOffset: { width: 0, height: SPACING.shadow },
                shadowOpacity: 0.3,
                shadowRadius: SPACING.lg,
                elevation: SPACING.sm,
              }}
            >
              <Ionicons name="key" size={40} color={COLORS.white} />
            </View>

            <Text variant="h1" color="text.primary" style={{ textAlign: 'center', marginBottom: SPACING.sm }}>
              Quên mật khẩu
            </Text>

            <Text
              variant="body1"
              color="text.secondary"
              style={{ textAlign: 'center' }}
            >
              Nhập email của bạn để nhận hướng dẫn đặt lại mật khẩu
            </Text>
          </View>

          {/* Reset Form */}
          <View style={{ gap: SPACING.lg }}>
            {/* Email Input */}
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Nhập email đã đăng ký"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={emailError}
              leftIcon={<Ionicons name="mail-outline" size={20} color={COLORS.text.secondary} />}
            />

            {/* Reset Button */}
            <Button
              title="Gửi hướng dẫn"
              onPress={handleResetPassword}
              loading={isLoading}
              style={{ marginTop: SPACING.md }}
            />
          </View>

          {/* Help Text */}
          <View style={{ alignItems: 'center', marginTop: SPACING.xl }}>
            <Text
              variant="body2"
              color="text.secondary"
              style={{ textAlign: 'center', lineHeight: 20 }}
            >
              Chúng tôi sẽ gửi email chứa liên kết đặt lại mật khẩu đến địa chỉ email của bạn trong vòng vài phút.
            </Text>
          </View>

          {/* Back to Login */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: SPACING.xl,
            }}
          >
            <Text variant="body2" color="text.secondary">
              Nhớ mật khẩu?{' '}
            </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text variant="body2" color="primary" style={{ fontWeight: '600' }}>
                  Đăng nhập
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeView>
  );
}
