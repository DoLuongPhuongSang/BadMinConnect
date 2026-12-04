// 🎨 Unified Font Loader - SINGLE SOURCE OF TRUTH
// Load all fonts for the app

export const FONTS = {
  // Arimo - Primary font (from BadMinConnect)
  'Arimo-Regular': require('../../../assets/fonts/Montserrat-Regular.ttf'), // Using Montserrat as Arimo fallback
  'Arimo-Bold': require('../../../assets/fonts/Montserrat-Bold.ttf'),
  'Arimo-SemiBold': require('../../../assets/fonts/Montserrat-SemiBold.ttf'),
  'Arimo-Medium': require('../../../assets/fonts/Montserrat-Medium.ttf'),
  'Arimo-Light': require('../../../assets/fonts/Montserrat-Light.ttf'),

  // Montserrat - Secondary font (from root)
  'Montserrat-Regular': require('../../../assets/fonts/Montserrat-Regular.ttf'),
  'Montserrat-Bold': require('../../../assets/fonts/Montserrat-Bold.ttf'),
  'Montserrat-SemiBold': require('../../../assets/fonts/Montserrat-SemiBold.ttf'),
  'Montserrat-Medium': require('../../../assets/fonts/Montserrat-Medium.ttf'),
  'Montserrat-Light': require('../../../assets/fonts/Montserrat-Light.ttf'),
  'Montserrat-ExtraBold': require('../../../assets/fonts/Montserrat-ExtraBold.ttf'),
  'Montserrat-ExtraLight': require('../../../assets/fonts/Montserrat-ExtraLight.ttf'),
  'Montserrat-Thin': require('../../../assets/fonts/Montserrat-Thin.ttf'),

  // Roboto - Fallback font (from root)
  'Roboto-Regular': require('../fonts/static/Roboto-Regular.ttf'),
  'Roboto-Bold': require('../fonts/static/Roboto-Bold.ttf'),
  'Roboto-Medium': require('../fonts/static/Roboto-Medium.ttf'),
  'Roboto-Light': require('../fonts/static/Roboto-Light.ttf'),
} as const;

// Font family mapping for easy reference
export const FONT_FAMILIES = {
  primary: 'Arimo',
  secondary: 'Montserrat',
  fallback: 'Roboto',
} as const;

// Font weight mapping
export const FONT_WEIGHTS = {
  thin: '100' as const,
  light: '300' as const,
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
} as const;

// Font size scale (responsive)
export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

// Line height ratios
export const LINE_HEIGHTS = {
  tight: 1.2,
  normal: 1.4,
  relaxed: 1.6,
  loose: 1.8,
} as const;
