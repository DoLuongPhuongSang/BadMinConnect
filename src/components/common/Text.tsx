// 📝 Unified Text Component - TypeScript + Theme-aware
// Replaces AppText.jsx with typography variants and color support

import React from 'react';
import {
  Text as RNText,
  StyleSheet,
  TextProps as RNTextProps,
  TextStyle,
} from 'react-native';
import { COLORS, TYPOGRAPHY } from '@/src/styles';

export interface TextProps extends RNTextProps {
  variant?: keyof typeof TYPOGRAPHY;
  color?: keyof typeof COLORS | string;
  children: React.ReactNode;
  style?: TextStyle;
}

export const Text: React.FC<TextProps> = ({
  variant = 'body1',
  color,
  children,
  style,
  ...rest
}) => {
  const getTextStyle = (): TextStyle[] => {
    const baseStyle: TextStyle[] = [];

    // Typography variant
    if (variant && TYPOGRAPHY[variant]) {
      baseStyle.push(TYPOGRAPHY[variant]);
    }

    // Color override
    if (color) {
      if (typeof color === 'string') {
        // Direct color value (hex, rgba, etc.)
        baseStyle.push({ color });
      } else if (COLORS[color]) {
        // Theme color key
        baseStyle.push({ color: COLORS[color] });
      } else if (COLORS.text && COLORS.text[color as keyof typeof COLORS.text]) {
        // Text color key
        baseStyle.push({ color: COLORS.text[color as keyof typeof COLORS.text] });
      }
    }

    // Custom style
    if (style) {
      baseStyle.push(style);
    }

    return baseStyle;
  };

  return (
    <RNText style={getTextStyle()} {...rest}>
      {children}
    </RNText>
  );
};

const styles = StyleSheet.create({
  // Additional utility styles can be added here if needed
});

// Legacy exports for backward compatibility during migration
export { Text as AppText };
export default Text;

// Legacy variant exports (for compatibility)
export const BoldText: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="h2" {...props} />
);

export const MediumText: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="body1" {...props} />
);

export const LightText: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="body2" {...props} />
);
