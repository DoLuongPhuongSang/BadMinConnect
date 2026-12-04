// constants/theme.js - Hệ thống màu thống nhất
export const AppColors = {
  // Primary Colors - Xanh lá chủ đạo
  primary: "#2D5016", // Xanh đậm chính
  primaryLight: "#4A7C2C", // Xanh sáng
  primaryDark: "#1A3D0A", // Xanh tối

  // Secondary Colors
  secondary: "#8BC34A", // Xanh nõn chuối
  secondaryLight: "#B2F781", // Xanh neon nhạt
  secondaryDark: "#689F38", // Xanh đậm hơn

  // Accent Colors
  accent: "#CCFABE", // Xanh mint nhạt
  accentDark: "#A8E890", // Xanh mint đậm

  // Status Colors
  success: "#4CAF50",
  error: "#F44336",
  warning: "#FF9800",
  info: "#2196F3",

  // Neutral Colors
  white: "#FFFFFF",
  black: "#000000",
  gray100: "#F5F5F5",
  gray200: "#EEEEEE",
  gray300: "#E0E0E0",
  gray400: "#BDBDBD",
  gray500: "#9E9E9E",
  gray600: "#757575",
  gray700: "#616161",
  gray800: "#424242",
  gray900: "#212121",

  // Text Colors
  textPrimary: "#212121",
  textSecondary: "#757575",
  textDisabled: "#BDBDBD",
  textWhite: "#FFFFFF",
  text: "#1F160F",
  textMuted: "rgba(31, 22, 15, 0.64)",

  // Background
  background: "transparent",
  backgroundWhite: "transparent",

  // Chat Specific
  chatBubbleSent: "#E8F5E9", // Xanh nhạt cho tin nhắn gửi
  chatBubbleReceived: "#F5F5F5", // Xám cho tin nhắn nhận

  // Badge
  badgeRed: "#F44336",
  badgeGreen: "#4CAF50",

  // Border
  border: "#E0E0E0",
  borderDark: "#BDBDBD",
};

export const AppSizes = {
  // Spacing
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,

  // Border Radius
  radiusSm: 6,
  radiusMd: 10,
  radiusLg: 14,
  radiusXl: 20,
  radiusFull: 9999,

  // Icon Sizes
  iconXs: 16,
  iconSm: 20,
  iconMd: 24,
  iconLg: 28,
  iconXl: 32,

  // Avatar
  avatarSm: 32,
  avatarMd: 40,
  avatarLg: 60,
  avatarXl: 80,
};

export const AppFonts = {
  // Font Sizes
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 20,
  xxxl: 24,
  huge: 28,

  // Font Weights
  regular: "400",
  medium: "500",
  semiBold: "600",
  bold: "700",
};

// Pricing
export const COURT_PRICING = {
  hourlyRate: 120000, // 120k/giờ
  currency: "đ",
  minBookingHours: 1,
  maxBookingHours: 8,
  openingHour: 6,
  closingHour: 22,
};

// Return a small theme object derived from darkMode for dynamic styling
export function getTheme(darkMode) {
  return {
    //  MAIN COLORS
    primary: darkMode
      ? AppColors.secondary   // sáng hơn cho dark mode
      : AppColors.primary,         

    primaryDark: AppColors.primaryDark,

    // BACKGROUND
    headerBg: darkMode ? "rgba(20,20,20,0.15)" : "rgba(204,250,190,0.85)",
    sectionBg: darkMode ? "rgba(10,10,10,0.6)" : "rgba(204,250,190,0.85)",
    cardBg: darkMode ? "rgba(15,15,15,0.48)" : AppColors.white,
    card1Bg: darkMode ? AppColors.white : "rgba(204,250,190,0.85)",
    card2Bg: darkMode ? "rgba(204,250,190,0.85)" : AppColors.white,

    // TEXT
    textPrimary: darkMode ? AppColors.textWhite : AppColors.textPrimary,
    textSecondary: darkMode ? "#99A1AF" : AppColors.textSecondary,
    textheading: darkMode ? "#B2F781" : AppColors.primary,
    textprimary: darkMode ? AppColors.textWhite : AppColors.primary,
    textprimary1: darkMode ? AppColors.text : AppColors.primary,
    textprimary2: darkMode
      ? AppColors.gray700   
      : AppColors.primary,   
    // NAV
    iconBg: darkMode ? AppColors.primaryDark : AppColors.secondary,
    navActive: darkMode ? AppColors.textWhite : AppColors.primary,
    navInactive: darkMode ? "#99A1AF" : AppColors.gray500,
    navBg: darkMode ? AppColors.primaryDark : AppColors.white,

    // IMAGE
    backgroundImage: darkMode
      ? require("../images/background1toi.png")
      : require("../images/background1.png"),
    backgroundImage1: darkMode
      ? require("../images/backgroundtoi.png")
      : require("../images/background.png"),
    // CHAT
    online: darkMode ? "#4ADE80" : "#2E7D32",
    offline: darkMode ? "#9CA3AF" : "#6B7280",

  };
  
}

