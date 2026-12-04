import React from "react";
import { TouchableOpacity, Text, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AppColors, AppSizes, AppFonts } from "../constants/theme";

const AppButton = ({
  title,
  onPress,
  variant = "primary",
  icon,
  disabled = false,
  style,
  textStyle,
  fullWidth = false,
  ...props
}) => {
  const getButtonStyle = () => {
    switch (variant) {
      case "primary":
        return styles.primaryButton;
      case "secondary":
        return styles.secondaryButton;
      case "danger":
        return styles.dangerButton;
      default:
        return styles.primaryButton;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case "primary":
        return styles.primaryText;
      case "secondary":
        return styles.secondaryText;
      case "danger":
        return styles.dangerText;
      default:
        return styles.primaryText;
    }
  };

  if (variant === "primary") {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
        style={[
          styles.buttonBase,
          fullWidth && styles.fullWidth,
          disabled && styles.disabled,
          style,
        ]}
        {...props}
      >
        <LinearGradient
          colors={[AppColors.secondaryLight, AppColors.secondary]}
          style={styles.gradientContent}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      style={[
        styles.buttonBase,
        getButtonStyle(),
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
      ]}
      {...props}
    >
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[getTextStyle(), textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonBase: {
    borderRadius: AppSizes.radiusMd,
    overflow: "hidden",
  },
  fullWidth: {
    width: "100%",
  },
  disabled: {
    opacity: 0.5,
  },
  gradientContent: {
    flexDirection: "row",
    paddingVertical: AppSizes.md,
    paddingHorizontal: AppSizes.lg,
    alignItems: "center",
    justifyContent: "center",
    gap: AppSizes.sm,
  },
  primaryButton: {
    flexDirection: "row",
    paddingVertical: AppSizes.md,
    paddingHorizontal: AppSizes.lg,
    alignItems: "center",
    justifyContent: "center",
    gap: AppSizes.sm,
  },
  secondaryButton: {
    flexDirection: "row",
    paddingVertical: AppSizes.md,
    paddingHorizontal: AppSizes.lg,
    borderWidth: 1.5,
    borderColor: AppColors.secondary,
    backgroundColor: AppColors.white,
    alignItems: "center",
    justifyContent: "center",
    gap: AppSizes.sm,
  },
  dangerButton: {
    flexDirection: "row",
    paddingVertical: AppSizes.md,
    paddingHorizontal: AppSizes.lg,
    borderWidth: 1.5,
    borderColor: AppColors.error,
    backgroundColor: "rgba(244, 67, 54, 0.05)",
    alignItems: "center",
    justifyContent: "center",
    gap: AppSizes.sm,
  },
  primaryText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.bold,
    color: AppColors.white,
  },
  secondaryText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.secondary,
  },
  dangerText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.error,
  },
  iconContainer: {
    marginRight: AppSizes.xxs,
  },
});

export default AppButton;
