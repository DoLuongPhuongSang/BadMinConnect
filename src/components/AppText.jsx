import React from "react";
import { StyleSheet, Text } from "react-native";
import { s } from "react-native-size-matters";
import { AppColors } from "../styles/colors";
import { AppFonts } from "../styles/fonts";

const AppText = ({ children, style, variant = "medium", ...rest }) => {
  return (
    <Text style={[styles[variant], style]} {...rest}>
      {children}
    </Text>
  );
};

export default AppText;

const styles = StyleSheet.create({
  bold: {
    fontSize: s(20),
    fontWeight: "bold",
    color: AppColors.black,
    fontFamily: AppFonts.RobotoBold,
  },
  medium: {
    fontSize: s(18),
    color: AppColors.black,
    fontFamily: AppFonts.RobotoMedium,
  },
  light: {
    fontSize: s(16),
    color: AppColors.black,
    fontFamily: AppFonts.RobotoLight,
  },
});
