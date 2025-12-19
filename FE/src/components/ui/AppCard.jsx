import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { AppColors, AppSizes } from '../../constants/theme';
import { useSelector } from 'react-redux';
import { getTheme } from '../../constants/theme';

export default function AppCard({ children, onPress, style, elevated = true }) {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      style={[
        styles.card,
        {
          backgroundColor: theme.cardBg,
          shadowColor: darkMode ? AppColors.white : AppColors.black,
        },
        elevated && styles.elevated,
        style,
      ]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      {children}
    </Container>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: AppSizes.radiusMd,
    padding: AppSizes.md,
    marginVertical: AppSizes.sm,
  },
  elevated: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});
