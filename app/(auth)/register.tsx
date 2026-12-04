// 📝 Register Screen - User registration
// Uses unified components and Redux for state management

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/src/components/common/Button';
import { Input } from '@/src/components/common/Input';
import { Text } from '@/src/components/common/Text';
import { SafeView } from '@/src/components/common/SafeView';
import { useAppDispatch, useAppSelector } from '@/src/store/hooks';
import { registerUser, clearError } from '@/src/store/slices/auth.slice';
import { COLORS, SPACING } from '@/src/styles';

export default function RegisterScreen() {
  const dispatch = useAppDispatch();

  // Redux state
  const { isLoading, error } = useAppSelector((state) => state.auth);

  // Local state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Error states
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  // Clear errors when component mounts
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Clear errors when inputs change
  useEffect(() => {
    if (nameError && name) setNameError('');
    if (emailError && email) setEmailError('');
    if (passwordError && password) setPasswordError('');
    if (confirmPasswordError && confirmPassword) setConfirmPasswordError('');
    if (phoneError && phone) setPhoneError('');
  }, [name, email, password, confirmPassword, phone, nameError, emailError, passwordError, confirmPasswordError, phoneError]);

  const validateForm = () => {
    let isValid = true;

    if (!name.trim()) {
      setNameError('Vui lòng nhập họ tên');
      isValid = false;
    } else if (name.trim().length < 2) {
      setNameError('Họ tên phải có ít nhất 2 ký tự');
      isValid = false;
    }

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

    if (!confirmPassword.trim()) {
      setConfirmPasswordError('Vui lòng xác nhận mật khẩu');
      isValid = false;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError('Mật khẩu xác nhận không khớp');
      isValid = false;
    }

    if (phone && !/^[0-9]{10,11}$/.test(phone.replace(/\s/g, ''))) {
      setPhoneError('Số điện thoại không hợp lệ');
      isValid = false;
    }

    return isValid;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(registerUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirmPassword,
        phone: phone ? phone.replace(/\s/g, '') : undefined,
      })).unwrap();
      // Navigation will be handled by AuthGate
    } catch (error: any) {
      console.error('Registration failed:', error);
    }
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
            paddingVertical: SPACING.xl,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={{ alignItems: 'center', marginBottom: SPACING.xl }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: COLORS.success,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: SPACING.lg,
                shadowColor: COLORS.success,
                shadowOffset: { width: 0, height: SPACING.shadow },
                shadowOpacity: 0.3,
                shadowRadius: SPACING.lg,
                elevation: SPACING.sm,
              }}
            >
              <Ionicons name="person-add" size={40} color={COLORS.white} />
            </View>

            <Text variant="h1" color="text.primary" style={{ textAlign: 'center', marginBottom: SPACING.sm }}>
              Tạo tài khoản
            </Text>

            <Text
              variant="body1"
              color="text.secondary"
              style={{ textAlign: 'center' }}
            >
              Tham gia cộng đồng cầu lông BadMinConnect
            </Text>
          </View>

          {/* Registration Form */}
          <View style={{ gap: SPACING.lg }}>
            {/* Name Input */}
            <Input
              label="Họ tên"
              value={name}
              onChangeText={setName}
              placeholder="Nhập họ tên đầy đủ"
              autoCapitalize="words"
              error={nameError}
              leftIcon={<Ionicons name="person-outline" size={20} color={COLORS.text.secondary} />}
            />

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

            {/* Phone Input (Optional) */}
            <Input
              label="Số điện thoại (tùy chọn)"
              value={phone}
              onChangeText={setPhone}
              placeholder="Nhập số điện thoại"
              keyboardType="phone-pad"
              error={phoneError}
              leftIcon={<Ionicons name="call-outline" size={20} color={COLORS.text.secondary} />}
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
              helperText="Mật khẩu phải có ít nhất 6 ký tự"
            />

            {/* Confirm Password Input */}
            <Input
              label="Xác nhận mật khẩu"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Nhập lại mật khẩu"
              secureTextEntry
              error={confirmPasswordError}
              leftIcon={<Ionicons name="shield-checkmark-outline" size={20} color={COLORS.text.secondary} />}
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

            {/* Register Button */}
            <Button
              title="Đăng ký"
              onPress={handleRegister}
              loading={isLoading}
              style={{ marginTop: SPACING.md }}
            />
          </View>

          {/* Terms and Conditions */}
          <View style={{ alignItems: 'center', marginTop: SPACING.lg }}>
            <Text
              variant="caption"
              color="text.secondary"
              style={{ textAlign: 'center', lineHeight: 20 }}
            >
              Bằng việc đăng ký, bạn đồng ý với{' '}
              <Text variant="caption" color="primary" style={{ textDecorationLine: 'underline' }}>
                Điều khoản sử dụng
              </Text>{' '}
              và{' '}
              <Text variant="caption" color="primary" style={{ textDecorationLine: 'underline' }}>
                Chính sách bảo mật
              </Text>{' '}
              của chúng tôi.
            </Text>
          </View>

          {/* Login Link */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: SPACING.xl,
            }}
          >
            <Text variant="body2" color="text.secondary">
              Đã có tài khoản?{' '}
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
