import React, { useState } from 'react';
import { 
  View, 
  ScrollView, 
  TouchableOpacity, 
  ImageBackground, 
  KeyboardAvoidingView, 
  Platform, 
  Image 
} from 'react-native';
import { Typography } from '../../components/ui/Typography';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { styles } from '../../styles/authStyles';
import Logo from '../../images/Logo_dk_dn_qmk.svg';

export default function RegisterScreen() {
  const navigation = useNavigation();
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [gender, setGender] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  const onChangeDate = (_: any, selectedDate?: Date) => {
    if (selectedDate) {
      setShowPicker(false);
      setDate(selectedDate);
    }
  };

  const formatDate = (d: Date): string => {
    return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
  };

  const validateEmail = (email: string): boolean => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (!validateEmail(text)) setEmailError('Email không hợp lệ');
    else setEmailError('');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ImageBackground
        source={require('../../images/background1.png')}
        style={styles.background} 
        resizeMode="cover"
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Logo width={120} height={120} />
          </View>

          {/* Title */}
          <Typography variant="heading1" style={styles.headingCenter}>
            ĐĂNG KÝ
          </Typography>

          {/* Inputs */}
          <Input label="Tên người dùng" placeholder="Nhập tên người dùng của bạn" />

          {/* Email */}
          <Input 
            label="Địa chỉ email" 
            placeholder="Nhập email ..." 
            value={email}
            onChangeText={handleEmailChange} 
          />
          {emailError ? (
            <Typography variant="smallText" style={styles.errorText}>
              {emailError}
            </Typography>
          ) : null}

          <View style={styles.passwordContainer}>
            <Input 
              label="Mật khẩu" 
              placeholder="Nhập mật khẩu" 
              secureTextEntry={!showPassword} 
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Image
                source={
                  showPassword
                    ? require('../../images/eye.png')
                    : require('../../images/eye-off.png')
                }
                style={styles.eyeIconImage}
              />
            </TouchableOpacity>
          </View>

          <Input label="Số điện thoại" placeholder="+84" />

          <TouchableOpacity onPress={() => setShowPicker(true)}>
            <Input label="Ngày sinh" defaultValue={formatDate(date)} editable={false} />
          </TouchableOpacity>

          {showPicker && (
            <DateTimePicker value={date} mode="date" display="default" onChange={onChangeDate} />
          )}

          {/* Gender */}
          <Typography variant="label" style={styles.label}>
            Giới tính
          </Typography>
          <View style={styles.genderContainer}>
            {['Nam','Nữ','Khác'].map(option => (
              <TouchableOpacity key={option} style={styles.genderOption} onPress={() => setGender(option)}>
                <View style={styles.radioOuter}>
                  {gender === option && <View style={styles.radioInner} />}
                </View>
                <Typography variant="mediumText">{option}</Typography>
              </TouchableOpacity>
            ))}
          </View>

          {/* Register button */}
          <Button 
            title="Đăng ký" 
            onPress={() => { if(!emailError) navigation.navigate("HomeScreen"); }} 
          />

          {/* Login link */}
          <Typography variant="smallText" style={styles.smallTextCenter}>
            Đã có tài khoản rồi?
            <Typography variant="link" onPress={() => navigation.navigate("LoginScreen")} style={styles.registerLink}>
              {' '}Đăng nhập
            </Typography>
          </Typography>
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}
