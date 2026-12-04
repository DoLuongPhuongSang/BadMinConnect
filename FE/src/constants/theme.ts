/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const COLORS = {
  primary: '#004528',
  secondary: '#5F8F3C',
  accent: '#B2F781',
  background: '#dcfce4',
  black: '#000000',
  text: '#1F160F',
  textMuted: 'rgba(31, 22, 15, 0.64)',
};

export const FONTS = {
  heading1: {
    fontFamily: 'Montserrat-ExtraBold',
    fontSize: 24,
    color: COLORS.primary,
  },
  label: {
    fontFamily: 'Montserrat-ExtraBold',
    fontSize: 16,
    color: COLORS.primary,
  },
  placeholder: {
    fontFamily: 'Montserrat-Bold',
    fontSize: 16,
    color: COLORS.textMuted,
  },
  regularText: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 16,
    color: COLORS.black,
  },
  link: {
    fontFamily: 'Montserrat-SemiBold',
    fontSize: 16,
    color: COLORS.secondary,
  },
  smallText: {
    fontFamily: 'Montserrat-Medium',
    fontSize: 14,
    color: COLORS.black,
  },
};
