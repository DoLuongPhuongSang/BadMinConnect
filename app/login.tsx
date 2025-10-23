import { View, ImageBackground, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import { Typography } from '@/components/ui/Typography';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Link } from 'expo-router';
import { styles } from '../styles/authStyles';

export default function LoginScreen() {
  const [rememberMe, setRememberMe] = useState(false);

  return (
    <ImageBackground
      source={require('@/assets/images/background.png')}
      style={styles.background}
    >
      <View style={styles.container}>
        <Typography variant="heading1" style={{ textAlign: 'center', marginBottom: 24 }}>
          ĐĂNG NHẬP
        </Typography>

        <Input label="Địa chỉ email" placeholder="Nhập email..." />
        <Input label="Mật khẩu" placeholder="Nhập mật khẩu" secureTextEntry />

        <View style={styles.actionsContainer}>
          <View style={styles.rememberMeContainer}>
            <TouchableOpacity
              style={[
                styles.rememberMeToggle,
                { backgroundColor: rememberMe ? '#5F8F3C' : '#D1D5DB' },
              ]}
              onPress={() => setRememberMe(!rememberMe)}
            >
              <View
                style={[
                  styles.rememberMeToggleInner,
                  { transform: [{ translateX: rememberMe ? 24 : 0 }] },
                ]}
              />
            </TouchableOpacity>
            <Typography variant="regularText" style={styles.rememberMeText}>
              Ghi nhớ
            </Typography>
          </View>

          <Link href="/forgot-password">
            <Typography
              variant="link"
            >
              Quên mật khẩu?
            </Typography>
          </Link>
        </View>

        <Button title="Đăng nhập" onPress={() => {}} />

        <Typography variant="smallText" style={{ textAlign: 'center', marginTop: 20 }}>
          Bạn chưa có tài khoản?{' '}
          <Link href="/register">
            <Typography variant="link" style ={{fontSize: 14, color: '#FE814B'}}>Đăng ký</Typography>
          </Link>
        </Typography>
      </View>
    </ImageBackground>
  );
}
