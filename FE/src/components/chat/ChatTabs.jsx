import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AppColors, AppSizes, AppFonts } from '../../constants/theme';

const ChatTabs = ({ activeTab, onTabChange, counts }) => {
  const tabs = [
    { id: 'all', label: 'Tất cả', count: counts.all },
    { id: 'personal', label: 'Cá nhân', count: counts.personal },
    { id: 'group', label: 'Nhóm', count: counts.group },
    { id: 'court', label: 'Sân', count: counts.court },
  ];

  return (
    <View style={styles.tabContainer}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.id}
          style={[styles.tab, activeTab === tab.id && styles.tabActive]}
          onPress={() => onTabChange(tab.id)}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
            {tab.label}
          </Text>
          {tab.count > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{tab.count}</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginHorizontal: AppSizes.lg,
    marginTop: AppSizes.md,
    marginBottom: AppSizes.sm,
    borderRadius: AppSizes.radiusMd,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: AppSizes.sm,
    paddingHorizontal: AppSizes.xs,
    borderRadius: AppSizes.radiusSm,
    gap: 4,
  },
  tabActive: {
    backgroundColor: AppColors.secondary,
    shadowColor: AppColors.secondary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textSecondary,
  },
  tabTextActive: {
    color: AppColors.white,
  },
  badge: {
    backgroundColor: AppColors.white,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: AppFonts.xs,
    fontWeight: AppFonts.bold,
    color: AppColors.secondary,
  },
});

export default ChatTabs;
