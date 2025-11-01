// 🎨 Unified Header Component - TypeScript + Theme-aware
// Migrated from BadMinConnect with theme integration

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING } from '@/src/styles';

export interface HeaderProps {
  notificationCount?: number;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
  title?: string;
  showLogo?: boolean;
  showNotifications?: boolean;
  showProfile?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  notificationCount = 0,
  onNotificationPress,
  onProfilePress,
  title = 'BadMinConnect',
  showLogo = true,
  showNotifications = true,
  showProfile = true,
}) => {
  return (
    <LinearGradient
      colors={['#C9FF94', '#7CB342', '#2D6A4F']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Left Section - Logo */}
        {showLogo && (
          <View style={styles.logoSection}>
            <View style={styles.logoPlaceholder}>
              <Ionicons name="badminton" size={32} color={COLORS.white} />
            </View>
          </View>
        )}

        {/* Center Section - Title */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>{title}</Text>
        </View>

        {/* Right Section - Icons */}
        <View style={styles.iconsSection}>
          {/* Notification Icon */}
          {showNotifications && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={onNotificationPress}
            >
              <Ionicons name="notifications" size={24} color={COLORS.white} />
              {notificationCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}

          {/* Profile Icon */}
          {showProfile && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={onProfilePress}
            >
              <Ionicons name="person-circle" size={24} color={COLORS.white} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: SPACING.shadow },
    shadowOpacity: 0.20,
    shadowRadius: SPACING.lg,
    elevation: SPACING.sm * 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoSection: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoPlaceholder: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleSection: {
    flex: 1,
    marginLeft: SPACING.sm,
    justifyContent: 'center',
  },
  title: {
    ...TYPOGRAPHY.h3,
    color: COLORS.white,
    textAlign: 'center',
  },
  iconsSection: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.error,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: SPACING.sm,
    elevation: SPACING.sm,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Arimo',
  },
});

export default Header;
