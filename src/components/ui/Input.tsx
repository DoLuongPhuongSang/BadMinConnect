import React from 'react';
import { View, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { Typography } from './Typography';
import { COLORS } from '../../constants/theme';

interface InputProps extends TextInputProps {
  label?: string;              // không bắt buộc
  secureTextEntry?: boolean;   
}

export const Input: React.FC<InputProps> = ({
  label,
  placeholder,
  secureTextEntry = false,
  value,
  editable = true,
  style,
  ...props
}) => {
  return (
    <View style={styles.container}>
      {label && <Typography variant="label">{label}</Typography>}
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        style={[styles.input, style]}
        secureTextEntry={secureTextEntry}
        value={value}
        editable={editable}
        {...props}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 12,
    marginTop: 6,
    fontFamily: 'Montserrat-Regular',
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 0.5,      // thêm viền
    borderColor: '#000000', // màu đen
  },
});
