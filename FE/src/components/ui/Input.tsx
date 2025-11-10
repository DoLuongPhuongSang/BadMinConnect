import React from 'react';
import { View, TextInput, StyleSheet, TextInputProps, TouchableOpacity, TextStyle } from 'react-native';
import { Typography } from './Typography';
import { AppColors } from '../../constants/theme';

interface InputProps extends TextInputProps {
  label?: string | React.ReactNode;
  secureTextEntry?: boolean;
  leftIcon?: React.ReactNode;   // icon bên trái
  rightIcon?: React.ReactNode;  // icon bên phải
  onPressIn?: () => void;       // sự kiện nhấn vào input
  labelStyle?: TextStyle;       
}

export const Input: React.FC<InputProps> = ({
  label,
  placeholder,
  secureTextEntry = false,
  value,
  editable = true,
  style,
  leftIcon,
  rightIcon,
  onPressIn,
  labelStyle, 
  ...props
}) => {
  return (
    <View style={styles.container}>
      {label && (
        <Typography variant="label" style={[styles.label, labelStyle]}>
          {label}
        </Typography>
      )}

      <View style={styles.inputWrapper}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

        <TextInput
          placeholder={placeholder}
          placeholderTextColor={AppColors.textMuted}
          style={[
            styles.input,
            leftIcon ? { paddingLeft: 8 } : {},
            rightIcon ? { paddingRight: 8 } : {},
            style,
          ]}
          secureTextEntry={secureTextEntry}
          value={value}
          editable={editable}
          onPressIn={onPressIn}
          {...props}
        />

        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  label: {
    color: AppColors.text,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: '#000',
    marginTop: 2,
    paddingHorizontal: 10,
  },
  leftIcon: {
    marginRight: 6,
  },
  rightIcon: {
    marginLeft: 6,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    color: AppColors.text,
  },
});
