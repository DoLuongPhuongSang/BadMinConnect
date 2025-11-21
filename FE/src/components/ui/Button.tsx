import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {AppColors} from "../../constants/theme";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "outline";
  style?: ViewStyle;
  fullWidth?: boolean;
  /** optional gradient colors to render a gradient background */
  gradientColors?: string[];
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  style,
  fullWidth,
  gradientColors,
}) => {
  const btnStyle = [
    styles.button,
    variant === "outline" && styles.outlineButton,
    fullWidth ? ({ width: '100%' } as ViewStyle) : undefined,
    style,
  ];

  // If gradientColors provided, render gradient inside the touchable
  return (
    <TouchableOpacity style={btnStyle} onPress={onPress} activeOpacity={0.85}>
      {gradientColors ? (
        <LinearGradient colors={gradientColors as any} style={styles.gradient} start={{x:0,y:0}} end={{x:1,y:1}}>
          <Text style={[styles.text, variant === 'outline' && styles.outlineText]}>{title}</Text>
        </LinearGradient>
      ) : (
        <View style={styles.content}>
          <Text style={[styles.text, variant === 'outline' && styles.outlineText]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: AppColors.primary,
    borderRadius: 30,
    paddingVertical: 0,
    alignItems: 'center',
    marginTop: 10,
    overflow: 'hidden',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: AppColors.primary,
  },
  gradient: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    width: '100%'
  },
  content: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%'
  },
  text: {
    fontFamily: 'Montserrat-Bold',
    fontSize: 14,
    color: 'white',
  },
  outlineText: {
    color: AppColors.primary,
  },
});
