import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AppColors, AppSizes, AppFonts } from '../../constants/theme';
import { useTranslation } from 'react-i18next';

const GroupTabs = ({ activeTab, onTabChange, myGroupsCount, pendingGroupsCount }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.tabContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'all' && styles.tabActive]}
        onPress={() => onTabChange('all')}
        activeOpacity={0.7}
      >
        <Text style={[styles.tabText, activeTab === 'all' && styles.tabTextActive]}>
          {t("groupList.tabs.all")}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, activeTab === 'my' && styles.tabActive]}
        onPress={() => onTabChange('my')}
        activeOpacity={0.7}
      >
        <Text style={[styles.tabText, activeTab === 'my' && styles.tabTextActive]}>
          {t("groupList.tabs.my")}
        </Text>
        {myGroupsCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{myGroupsCount}</Text>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, activeTab === 'pending' && styles.tabActive]}
        onPress={() => onTabChange('pending')}
        activeOpacity={0.7}
      >
        <Text style={[styles.tabText, activeTab === 'pending' && styles.tabTextActive]}>
          {t("groupList.tabs.pending")}
        </Text>
        {pendingGroupsCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{pendingGroupsCount}</Text>
          </View>
        )}
      </TouchableOpacity>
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
    paddingHorizontal: AppSizes.md,
    borderRadius: AppSizes.radiusSm,
    gap: 6,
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
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textSecondary,
  },
  tabTextActive: {
    color: AppColors.white,
  },
  badge: {
    backgroundColor: AppColors.white,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    fontSize: AppFonts.xs,
    fontWeight: AppFonts.bold,
    color: AppColors.secondary,
  },
});

export default GroupTabs;
