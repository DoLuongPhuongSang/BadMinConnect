// 📝 Typography System - Unified Font Styles
// Supports Arimo (primary), Montserrat (secondary), Roboto (fallback)

export const TYPOGRAPHY = {
  // Headings
  h1: {
    fontFamily: 'Arimo-Bold',
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
  },
  h2: {
    fontFamily: 'Arimo-Bold',
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 32,
  },
  h3: {
    fontFamily: 'Arimo-SemiBold',
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },

  // Body Text
  body1: {
    fontFamily: 'Arimo-Regular',
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  body2: {
    fontFamily: 'Arimo-Regular',
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },

  // Labels & UI Text
  label: {
    fontFamily: 'Arimo-SemiBold',
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  caption: {
    fontFamily: 'Arimo-Regular',
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },

  // Button Text
  button: {
    fontFamily: 'Arimo-Bold',
    fontSize: 16,
    fontWeight: '700' as const,
    lineHeight: 20,
  },

  // Tab Text
  tab: {
    fontFamily: 'Arimo-Regular',
    fontSize: 11,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
};

// Legacy font exports (for backward compatibility during migration)
export const AppFonts = {
  RobotoBold: "Roboto-Bold",
  RobotoMedium: "Roboto-Medium",
  RobotoLight: "Roboto-Light",
};

// Legacy typography (from constants/theme.ts)
export const FONTS = {
  heading1: {
    fontFamily: 'Montserrat-ExtraBold',
    fontSize: 24,
    color: '#004528', // Will be replaced with COLORS.primary
  },
  label: {
    fontFamily: 'Montserrat-ExtraBold',
    fontSize: 16,
    color: '#004528',
  },
  placeholder: {
    fontFamily: 'Montserrat-Bold',
    fontSize: 16,
    color: 'rgba(31, 22, 15, 0.64)',
  },
  regularText: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 16,
    color: '#000000',
  },
  link: {
    fontFamily: 'Montserrat-SemiBold',
    fontSize: 16,
    color: '#5F8F3C',
  },
  smallText: {
    fontFamily: 'Montserrat-Medium',
    fontSize: 14,
    color: '#000000',
  },
};
