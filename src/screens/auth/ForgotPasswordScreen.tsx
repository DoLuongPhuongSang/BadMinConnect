import { View, StyleSheet, ImageBackground } from 'react-native';
import { Typography } from '../../components/ui/Typography';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useNavigation } from '@react-navigation/native';
import { styles } from '../../styles/authStyles';

export default function ForgotPasswordScreen() {
  const navigation = useNavigation();

  return (
    <ImageBackground
      source={require('../../images/background1.png')}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <View style={styles.container}>
        <Typography variant="heading1" style={{ textAlign: 'center', marginBottom: 45 }}>
          QUÊN MẬT KHẨU
        </Typography>

        <Typography variant="regularText" style={{ textAlign: 'center', marginBottom: 16 }}>
          Để tiếp tục quá trình thiết lập lại mật khẩu, vui lòng nhập email của bạn
        </Typography>

        <Input placeholder="Nhập email ..." />
        <Button title="Tiếp tục" onPress={() => {}} />

        <Typography variant="smallText" style={{ marginTop: 20, textAlign: 'center' }}>
          Quay trở lại?
          <Typography
            variant="link"
            onPress={() => navigation.navigate("LoginScreen")}
          >
            {' '}Đăng nhập
          </Typography>
        </Typography>
      </View>
    </ImageBackground>
  );
}
