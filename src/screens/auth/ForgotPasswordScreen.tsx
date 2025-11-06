import React from 'react';
import { View, ImageBackground, ScrollView } from 'react-native';
import { Typography } from '../../components/ui/Typography';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useNavigation } from '@react-navigation/native';
import { styles } from '../../styles/authStyles';
import Logo from '../../images/Logo_dk_dn_qmk.svg';

export default function ForgotPasswordScreen() {
  const navigation = useNavigation();

  return (
    <ImageBackground
      source={require('../../images/background1.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Logo width={120} height={120} />
        </View>

        {/* Title */}
        <Typography variant="heading1" style={styles.headingCenter}>
          QUÊN MẬT KHẨU
        </Typography>

        <Typography variant="regularText" style={styles.smallTextCenter}>
          Để tiếp tục quá trình thiết lập lại mật khẩu, vui lòng nhập email của bạn
        </Typography>

        {/* Input & Button */}
        <Input placeholder="Nhập email ..." />
        <Button title="Tiếp tục" onPress={() => {}} />

        {/* Login link */}
        <Typography variant="smallText" style={styles.smallTextCenter}>
          Quay trở lại?
          <Typography
            variant="link"
            onPress={() => navigation.navigate("LoginScreen")}
            style={styles.registerLink}
          >
            {' '}Đăng nhập
          </Typography>
        </Typography>
      </ScrollView>
    </ImageBackground>
  );
}
