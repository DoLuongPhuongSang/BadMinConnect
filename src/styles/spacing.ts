// 📏 Spacing Scale - Consistent Spacing System
// 8px base unit with exponential scale

export const SPACING = {
  // Micro spacing
  xs: 4,    // 4px - Icon padding, small gaps
  sm: 8,    // 8px - Component padding, small margins

  // Base spacing
  md: 16,   // 16px - Standard padding, margins
  lg: 24,   // 24px - Large padding, section gaps

  // Macro spacing
  xl: 32,   // 32px - Container padding
  xxl: 48,  // 48px - Screen padding

  // Special spacing
  section: 24,  // Section gaps (same as lg)
  card: 20,     // Card border radius
  border: 1,    // Border width
  shadow: 4,    // Shadow offset
} as const;

// Common combinations for faster development
export const SPACING_PRESETS = {
  // Padding presets
  padding: {
    xs: { padding: SPACING.xs },
    sm: { padding: SPACING.sm },
    md: { padding: SPACING.md },
    lg: { padding: SPACING.lg },
    xl: { padding: SPACING.xl },
  },

  // Margin presets
  margin: {
    xs: { margin: SPACING.xs },
    sm: { margin: SPACING.sm },
    md: { margin: SPACING.md },
    lg: { margin: SPACING.lg },
    xl: { margin: SPACING.xl },
  },

  // Gap presets (for flexbox)
  gap: {
    xs: { gap: SPACING.xs },
    sm: { gap: SPACING.sm },
    md: { gap: SPACING.md },
    lg: { gap: SPACING.lg },
    xl: { gap: SPACING.xl },
  },
} as const;
