// 📝 Unified Input Component - TypeScript + Theme-aware
// Replaces AppTextInput.jsx with better UX, error states, and theme integration

import React, { useState } from 'react';
import {
  View,
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
  StyleSheet,
  Text,
  ViewStyle,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, THEME } from '@/src/styles';

export interface InputProps extends Omit<RNTextInputProps, 'style'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  inputStyle?: RNTextInputProps['style'];
  variant?: 'default' | 'outlined' | 'filled';
  size?: 'small' | 'medium' | 'large';
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  onRightIconPress,
  containerStyle,
  inputStyle,
  variant = 'outlined',
  size = 'medium',
  value,
  placeholder,
  secureTextEntry,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const getContainerStyle = () => {
    const baseStyle = [styles.container, styles[size]];

    if (containerStyle) {
      baseStyle.push(containerStyle);
    }

    return baseStyle;
  };

  const getInputStyle = () => {
    const baseStyle = [styles.input, styles[variant], styles[size]];

    // Focus state
    if (isFocused) {
      baseStyle.push(styles.focused);
    }

    // Error state
    if (error) {
      baseStyle.push(styles.error);
    }

    // Left icon padding
    if (leftIcon) {
      baseStyle.push(styles.withLeftIcon);
    }

    // Right icon padding
    if (rightIcon || secureTextEntry) {
      baseStyle.push(styles.withRightIcon);
    }

    // Custom input style
    if (inputStyle) {
      baseStyle.push(inputStyle);
    }

    return baseStyle;
  };

  const getInputContainerStyle = () => {
    const baseStyle = [styles.inputContainer];

    if (error) {
      baseStyle.push(styles.errorContainer);
    }

    return baseStyle;
  };

  return (
    <View style={getContainerStyle()}>
      {/* Label */}
      {label && (
        <Text style={[styles.label, error && styles.errorLabel]}>
          {label}
        </Text>
      )}

      {/* Input Container */}
      <View style={getInputContainerStyle()}>
        {/* Left Icon */}
        {leftIcon && (
          <View style={styles.leftIcon}>
            {leftIcon}
          </View>
        )}

        {/* Text Input */}
        <RNTextInput
          style={getInputStyle()}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={COLORS.text.disabled}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...rest}
        />

        {/* Right Icon or Password Toggle */}
        {secureTextEntry ? (
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={togglePasswordVisibility}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off' : 'eye'}
              size={20}
              color={COLORS.text.secondary}
            />
          </TouchableOpacity>
        ) : rightIcon ? (
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={onRightIconPress}
            disabled={!onRightIconPress}
          >
            {rightIcon}
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Error Message */}
      {error && (
        <View style={styles.errorRow}>
          <Ionicons
            name="alert-circle"
            size={16}
            color={COLORS.error}
            style={styles.errorIcon}
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Helper Text */}
      {helperText && !error && (
        <Text style={styles.helperText}>{helperText}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },

  // Sizes
  small: {
    // Smaller container if needed
  },
  medium: {
    // Default size
  },
  large: {
    // Larger container if needed
  },

  label: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text.primary,
    marginBottom: SPACING.xs,
    fontWeight: '600',
  },
  errorLabel: {
    color: COLORS.error,
  },

  inputContainer: {
    position: 'relative',
  },
  errorContainer: {
    // Error styling for container
  },

  input: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text.primary,
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.sm,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },

  // Variants
  outlined: {
    borderWidth: SPACING.border,
    borderColor: COLORS.border,
  },
  filled: {
    backgroundColor: COLORS.background,
    borderBottomWidth: SPACING.border * 2,
    borderBottomColor: COLORS.border,
    borderRadius: 0,
  },
  default: {
    borderWidth: SPACING.border,
    borderColor: COLORS.border,
  },

  // States
  focused: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  error: {
    borderColor: COLORS.error,
    borderWidth: 2,
  },

  // Icon padding
  withLeftIcon: {
    paddingLeft: SPACING.xl,
  },
  withRightIcon: {
    paddingRight: SPACING.xl,
  },

  leftIcon: {
    position: 'absolute',
    left: SPACING.sm,
    top: '50%',
    transform: [{ translateY: -10 }],
    zIndex: 1,
  },
  rightIcon: {
    position: 'absolute',
    right: SPACING.sm,
    top: '50%',
    transform: [{ translateY: -10 }],
    zIndex: 1,
  },

  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  errorIcon: {
    marginRight: SPACING.xs,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
  },

  helperText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
});

// Legacy export for backward compatibility during migration
export { Input as AppTextInput };
export default Input;
