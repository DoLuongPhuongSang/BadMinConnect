import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';

// Định nghĩa các kiểu font family
export const FONT_FAMILY = {
  regular: 'Montserrat-Regular',
  medium: 'Montserrat-Medium',
  semibold: 'Montserrat-SemiBold',
  bold: 'Montserrat-Bold',
  extrabold: 'Montserrat-ExtraBold',
} as const;

// Định nghĩa variant có thể sử dụng
export type TypographyVariant =
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'heading4'
  | 'label'
  | 'labelgg'
  | 'placeholder'
  | 'regularText'
  | 'link'
  | 'smallText'
  | 'mediumText';

// Định nghĩa FONTS với type rõ ràng để TypeScript không báo lỗi khi index
export const FONTS: Record<TypographyVariant, TextStyle> = {
  heading1: {
    fontFamily: FONT_FAMILY.extrabold,
    fontSize: 22,
    color: '#004528',
  },
  heading2: {
    fontFamily: FONT_FAMILY.extrabold,
    fontSize: 18,
    color: '#004528',
  },
  heading3: {
    fontFamily: FONT_FAMILY.extrabold,
    fontSize: 14,
    color: '#5F8F3C',
  },
  heading4: {
    fontFamily: FONT_FAMILY.extrabold,
    fontSize: 16,
    color: '#5F8F3C',
  },
  label: {
    fontFamily: FONT_FAMILY.extrabold,
    fontSize: 14,
    color: '#004528',
  },
  labelgg: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 14,
    color: '#004528',
  },
  placeholder: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 14,
    color: 'rgba(31,22,15,0.64)',
  },
  regularText: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 14,
    color: '#000000',
  },
  link: {
    fontFamily: FONT_FAMILY.semibold,
    fontSize: 14,
    color: '#5F8F3C',
  },
  smallText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 12,
    color: '#000000',
  },
  mediumText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 14,
    color: '#000000',
  },
};

// Props cho component Typography
interface TypographyProps extends TextProps {
  variant?: TypographyVariant;
  children: React.ReactNode;
}

// Component Typography sử dụng variant
export const Typography: React.FC<TypographyProps> = ({
  variant = 'regularText',
  style,
  children,
  ...props
}) => {
  return (
    <Text style={[FONTS[variant], style]} {...props}>
      {children}
    </Text>
  );
};
