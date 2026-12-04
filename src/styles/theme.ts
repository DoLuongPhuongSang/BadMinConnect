// 🎨 Complete Theme Object - SINGLE SOURCE OF TRUTH
// Combines colors, typography, and spacing into one theme

import { COLORS } from './colors';
import { TYPOGRAPHY } from './typography';
import { SPACING } from './spacing';

export const THEME = {
  colors: COLORS,
  typography: TYPOGRAPHY,
  spacing: SPACING,

  // Component-specific theme extensions
  components: {
    button: {
      primary: {
        backgroundColor: COLORS.primary,
        ...TYPOGRAPHY.button,
        color: COLORS.white,
      },
      secondary: {
        backgroundColor: COLORS.surface,
        borderColor: COLORS.primary,
        borderWidth: SPACING.border,
        ...TYPOGRAPHY.button,
        color: COLORS.primary,
      },
    },

    input: {
      default: {
        borderColor: COLORS.border,
        borderWidth: SPACING.border,
        borderRadius: SPACING.sm,
        padding: SPACING.md,
        ...TYPOGRAPHY.body1,
        color: COLORS.text.primary,
        backgroundColor: COLORS.surface,
      },
      focused: {
        borderColor: COLORS.primary,
        borderWidth: 2,
      },
      error: {
        borderColor: COLORS.error,
      },
    },

    card: {
      default: {
        backgroundColor: COLORS.surface,
        borderRadius: SPACING.card,
        padding: SPACING.lg,
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: SPACING.shadow },
        shadowOpacity: 0.12,
        shadowRadius: SPACING.lg,
        elevation: SPACING.sm,
      },
    },

    tab: {
      active: {
        color: COLORS.tab.active,
        fontWeight: '700' as const,
      },
      inactive: {
        color: COLORS.tab.inactive,
        fontWeight: '400' as const,
      },
    },
  },

  // Screen-specific themes
  screens: {
    home: {
      backgroundColor: COLORS.background,
      paddingHorizontal: SPACING.xl,
      paddingVertical: SPACING.lg,
    },
  },
} as const;

// Legacy theme exports (for backward compatibility during migration)
export const Colors = COLORS;
export const Fonts = TYPOGRAPHY;
