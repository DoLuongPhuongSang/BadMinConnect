import { View, ImageBackground, StyleSheet } from 'react-native';
import React from 'react';
import { Typography } from '@/components/ui/Typography';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Link } from 'expo-router';

export default function ForgotPasswordScreen() {
  return (
    <ImageBackground
      source={require('@/assets/images/background.png')}
      style={styles.background}
    >
      <View style={styles.container}>
        <Typography variant="heading1" style={{ textAlign: 'center', marginBottom: 24 }}>
          QUÊN MẬT KHẨU
        </Typography>

        <Typography
          variant="regularText"
          style={{ textAlign: 'center', marginBottom: 16 }}
        >
          Để tiếp tục quá trình thiết lập lại mật khẩu, vui lòng nhập email của bạn 
        </Typography>

        <Input placeholder="Nhập email ..." />

        <Button title="Tiếp tục" onPress={() => {}} />

        <Typography variant="smallText" style={{ marginTop: 20, textAlign: 'center' }}>
          Quay trở lại?{' '}
          <Link href="/login">
            <Typography variant="link">Đăng nhập</Typography>
          </Link>
        </Typography>

      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
});
