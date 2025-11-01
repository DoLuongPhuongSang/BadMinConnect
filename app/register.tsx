import React, { useState } from 'react';
import {
  View,
  ImageBackground,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Typography } from '@/components/ui/Typography';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Link } from 'expo-router';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { styles } from '../styles/authStyles';

export default function RegisterScreen() {
  const [date, setDate] = useState<Date>(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [gender, setGender] = useState<string>('');

  const onChangeDate = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (event.type === 'dismissed') {
      setShowPicker(false);
      return;
    }
    if (selectedDate) {
      setShowPicker(Platform.OS === 'ios');
      setDate(selectedDate);
    }
  };

  const formatDate = (d: Date) => {
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return (
    <ImageBackground
      source={require('@/assets/images/background.png')}
      style={styles.background}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Typography variant="heading1" style={{ textAlign: 'center', marginBottom: 24 }}>
          ĐĂNG KÝ
        </Typography>

        <Input label="Tên người dùng" placeholder="Nhập tên người dùng của bạn" />
        <Input label="Địa chỉ email" placeholder="Nhập email ..." />
        <Input label="Mật khẩu" placeholder="Nhập mật khẩu" secureTextEntry />
        <Input label="Số điện thoại" placeholder="+84" />

        {/* Ngày sinh */}
        <TouchableOpacity onPress={() => setShowPicker(true)}>
          <Input
            label="Ngày sinh"
            // @ts-ignore: Input component có thể chưa khai báo prop `defaultValue`
            defaultValue={formatDate(date)}
            editable={false}
            placeholder="Nhập/ Chọn ngày sinh"
          />
        </TouchableOpacity>
        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="default"
            onChange={onChangeDate}
          />
        )}

        {/* Giới tính */}
        <Typography variant="label" style={{ marginBottom: 8 }}>
          Giới tính
        </Typography>
        <View style={localStyles.genderContainer}>
          {['Nam', 'Nữ', 'Khác'].map((option) => (
            <TouchableOpacity
              key={option}
              style={localStyles.genderOption}
              onPress={() => setGender(option)}
            >
              <View style={localStyles.radioOuter}>
                {gender === option && <View style={localStyles.radioInner} />}
              </View>
              <Typography variant="mediumText">{option}</Typography>
            </TouchableOpacity>
          ))}
        </View>

        <Button title="Đăng ký" onPress={() => {}} />

        <Typography variant="smallText" style={{ marginTop: 20, textAlign: 'center' }}>
          Đã có tài khoản rồi?{' '}
          <Link href="/login">
            <Typography variant="link" style ={{fontSize: 14, color: '#FE814B'}}>Đăng nhập</Typography>
          </Link>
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
