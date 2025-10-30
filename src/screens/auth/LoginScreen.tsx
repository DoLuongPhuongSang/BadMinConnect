import { View, TouchableOpacity, ImageBackground } from 'react-native';
import React, { useState } from 'react';
import { Typography } from '../../components/ui/Typography';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useNavigation } from '@react-navigation/native';
import { styles } from '../../styles/authStyles';

export default function LoginScreen() {
  const navigation = useNavigation();
  const [rememberMe, setRememberMe] = useState(false);

  return (
    <ImageBackground
      source={require('../../images/background1.png')}
      style={styles.container}  
      resizeMode="cover"
    >
      <Typography variant="heading1" style={{ textAlign: 'center', marginBottom: 45 }}>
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
          <Typography variant="regularText" style={styles.rememberMeText}>Ghi nhớ</Typography>
        </View>

        <Typography
          variant="link"
          onPress={() => navigation.navigate("ForgotPasswordScreen")}
        >
          Quên mật khẩu?
        </Typography>
      </View>

      <Button title="Đăng nhập" onPress={() => navigation.navigate("HomeScreen")} />

      <Typography variant="smallText" style={{ textAlign: 'center', marginTop: 20 }}>
        Bạn chưa có tài khoản?
        <Typography
          variant="link"
          onPress={() => navigation.navigate("RegisterScreen")}
          style={{ fontSize: 14, color: '#FE814B' }}
        >
          {' '}Đăng ký
        </Typography>
      </Typography>
    </ImageBackground>
  );
}
