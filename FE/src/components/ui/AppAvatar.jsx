import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppColors, AppSizes, AppFonts } from '../../constants/theme';
import { useSelector } from 'react-redux';
import { getTheme } from '../../constants/theme';

export default function AppAvatar({
  source,
  name,
  size = 'medium',
  showOnlineIndicator = false,
  isOnline = false,
  style,
}) {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const getSize = () => {
    switch (size) {
      case 'small':
        return AppSizes.avatarSm;
      case 'large':
        return AppSizes.avatarLg;
      case 'xlarge':
        return AppSizes.avatarXl;
      default:
        return AppSizes.avatarMd;
    }
  };

  const avatarSize = getSize();
  const fontSize = avatarSize / 2.5;

  const getInitials = () => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <View style={[{ width: avatarSize, height: avatarSize }, style]}>
      {source ? (
        <Image
          source={source}
          style={[
            styles.image,
            {
              width: avatarSize,
              height: avatarSize,
              borderRadius: avatarSize / 2,
            },
          ]}
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            {
              width: avatarSize,
              height: avatarSize,
              borderRadius: avatarSize / 2,
              backgroundColor: theme.primary,
            },
          ]}
        >
          {name ? (
            <Text style={[styles.initials, { fontSize, color: AppColors.white }]}>
              {getInitials()}
            </Text>
          ) : (
            <Ionicons name="person" size={avatarSize / 2} color={AppColors.white} />
          )}
        </View>
      )}
      {showOnlineIndicator && (
        <View
          style={[
            styles.onlineIndicator,
            {
              backgroundColor: isOnline ? theme.online : theme.offline,
              width: avatarSize / 4,
              height: avatarSize / 4,
              borderRadius: avatarSize / 8,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    resizeMode: 'cover',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: AppFonts.bold,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: AppColors.white,
  },
});
