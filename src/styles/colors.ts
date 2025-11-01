// 🎨 Unified Color Palette - SINGLE SOURCE OF TRUTH
// All colors used across BadMinConnect app

export const COLORS = {
  // Primary Colors (from BadMinConnect)
  primary: '#16A34A',      // Green primary
  secondary: '#1B4332',    // Dark green
  tertiary: '#95E061',     // Light green (FAB)

  // Status Colors
  success: '#22C55E',
  error: '#FB2C36',
  warning: '#F59E0B',

  // Neutral Colors
  background: '#F6F8F7',   // Main background
  surface: '#FFFFFF',     // Card surfaces
  border: '#E6E9E7',      // Borders

  // Text Colors
  text: {
    primary: '#171717',   // Dark text
    secondary: '#737373', // Muted text
    disabled: '#A1A1AF',  // Disabled text
  },

  // Tab Navigation
  tab: {
    active: '#1B4332',
    inactive: '#6B8E23',
  },

  // Legacy colors (from root project) - for migration
  legacy: {
    primary: '#004528',    // Old primary
    secondary: '#5F8F3C',  // Old secondary
    accent: '#B2F781',     // Old accent
    background: '#dcfce4', // Old background
    text: '#1F160F',       // Old text
    textMuted: 'rgba(31, 22, 15, 0.64)',
  },

  // Basic colors (for backward compatibility)
  black: '#000000',
  white: '#FFFFFF',
  lightGray: '#EEEEEE',
  mediumGray: '#CCCCCC',
};

// Export legacy colors for backward compatibility during migration
export const AppColors = {
  primary: COLORS.primary,
  secondary: COLORS.secondary,
  black: COLORS.black,
  white: COLORS.white,
  lightGray: COLORS.lightGray,
  mediumGray: COLORS.mediumGray,
};
