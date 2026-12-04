import { Pressable, StyleSheet, Text, View } from "react-native";
import React from "react";
import { s, vs } from "react-native-size-matters";
import AppText from "./AppText";
import { AppColors } from "../styles/colors";

// Legacy component - use Button from @/src/components/common/Button instead

const AppButton = ({
  onPress,
  title,
  backgroundColor = AppColors.black,
  textColor = AppColors.white,
  style,
  textStyle,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        { opacity: pressed ? 0.5 : 1 },
        styles.button,
        { backgroundColor: backgroundColor },
        style,
      ]}
    >
      <AppText style={[{ color: textColor }, textStyle]} variant="medium">
        {title}
      </AppText>
    </Pressable>
  );
};

export default AppButton;

const styles = StyleSheet.create({
  button: {
    width: "100%",
    height: vs(40),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: s(25),
    alignSelf: "center",
  },
});
