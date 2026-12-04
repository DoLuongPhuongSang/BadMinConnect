import { TextStyle } from 'react-native';

export const FONT_FAMILY = {
  regular: 'Montserrat-Regular',
  medium: 'Montserrat-Medium',
  semibold: 'Montserrat-SemiBold',
  bold: 'Montserrat-Bold',
  extrabold: 'Montserrat-ExtraBold',
};

export const TEXT_STYLES: Record<string, TextStyle> = {
  // Kiểu tiêu đề "ĐĂNG KÝ / ĐĂNG NHẬP"
  heading1: {
    fontFamily: FONT_FAMILY.extrabold,
    fontSize: 24,
    color: '#004528',
  },

  // Label: "Tên người dùng", "Email"
  label: {
    fontFamily: FONT_FAMILY.extrabold,
    fontSize: 16,
    color: '#004528',
  },

  // Placeholder: "Nhập tên người dùng"
  placeholder: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 16,
    color: 'rgba(31, 22, 15, 0.64)',
  },

  // Ghi nhớ tài khoản
  regularText: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 16,
    color: '#000000',
  },

  // “Quên mật khẩu?”
  link: {
    fontFamily: FONT_FAMILY.semibold,
    fontSize: 16,
    color: '#5F8F3C',
  },

  // “Bạn chưa có tài khoản?”
  smallText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 14,
    color: '#000000',
  },
    mediumText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 16,
    color: '#000000',
  },
};
