import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, Platform, StyleSheet, ImageBackground } from 'react-native';
import { Typography } from '../../components/ui/Typography';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { styles } from '../../styles/authStyles';

export default function RegisterScreen() {
  const navigation = useNavigation();
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [gender, setGender] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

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
    if (!validateEmail(text)) {
      setEmailError('Email không hợp lệ');
    } else {
      setEmailError('');
    }
  };

  return (
    <ImageBackground
      source={require('../../images/background1.png')}
      style={{ flex: 1 }} 
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={[styles.container, { paddingTop: 130 }]} >
        <Typography variant="heading1" style={{ textAlign: 'center', marginBottom: 4 }}>
          ĐĂNG KÝ
        </Typography>

        <Input label="Tên người dùng" placeholder="Nhập tên người dùng của bạn" />
        <Input 
          label="Địa chỉ email" 
          placeholder="Nhập email ..." 
          value={email}
          onChangeText={handleEmailChange} 
        />
        {emailError ? (
          <Typography variant="smallText" style={{ color: 'red', marginBottom: 8 }}>
            {emailError}
          </Typography>
        ) : null}
        
        <Input label="Mật khẩu" placeholder="Nhập mật khẩu" secureTextEntry />
        <Input label="Số điện thoại" placeholder="+84" />

        <TouchableOpacity onPress={() => setShowPicker(true)}>
          <Input label="Ngày sinh" defaultValue={formatDate(date)} editable={false} />
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker value={date} mode="date" display="default" onChange={onChangeDate} />
        )}

        <Typography variant="label" style={{ marginBottom: 8 }}>Giới tính</Typography>
        <View style={localStyles.genderContainer}>
          {['Nam','Nữ','Khác'].map((option) => (
            <TouchableOpacity key={option} style={localStyles.genderOption} onPress={() => setGender(option)}>
              <View style={localStyles.radioOuter}>
                {gender === option && <View style={localStyles.radioInner} />}
              </View>
              <Typography variant="mediumText">{option}</Typography>
            </TouchableOpacity>
          ))}
        </View>

        <Button 
          title="Đăng ký" 
          onPress={() => {
            if (!emailError) {
              navigation.navigate("HomeScreen");
            }
          }} 
          style={{ marginTop: 0 }} 
        />

        <Typography variant="smallText" style={{ marginTop: 8, textAlign: 'center' }}>
          Đã có tài khoản rồi?
          <Typography
            variant="link"
            onPress={() => navigation.navigate("LoginScreen")}
            style={{ fontSize: 14, color: '#FE814B' }}
          >
            {' '}Đăng nhập
          </Typography>
        </Typography>
      </ScrollView>
    </ImageBackground>
  );
}

const localStyles = StyleSheet.create({
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  genderOption: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#000',
  },
});
