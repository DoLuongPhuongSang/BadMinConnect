import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppColors, AppSizes, AppFonts } from '../../constants/theme';
import { useTranslation } from 'react-i18next';
import { levelToDisplay } from '../../utils/levelMapping';

const GroupCard = ({ item, onPress, onToggleJoin, showDeleteIcon, onDelete }) => {
  const { t } = useTranslation();

  const getButtonConfig = () => {
    switch (item.status) {
      case 'joined':
        return {
          icon: 'checkmark-circle',
          text: t("groupList.card.joined"),
          color: AppColors.white,
          bgColor: AppColors.secondary,
          borderColor: AppColors.secondary,
          disabled: false,
        };
      case 'pending':
        return {
          icon: 'time-outline',
          text: t("groupList.card.pending"),
          color: AppColors.warning,
          bgColor: 'rgba(255, 193, 7, 0.1)',
          borderColor: AppColors.warning,
          disabled: true,
        };
      default:
        return {
          icon: 'add-circle-outline',
          text: t("groupList.card.join"),
          color: AppColors.secondary,
          bgColor: 'rgba(255, 255, 255, 0.9)',
          borderColor: AppColors.secondary,
          disabled: false,
        };
    }
  };

  const buttonConfig = getButtonConfig();

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardTouchable}
        onPress={() => onPress(item)}
        activeOpacity={0.7}
      >
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Ionicons name="images-outline" size={32} color={AppColors.gray400} />
          </View>
        )}
        <View style={styles.cardBody}>
          <Text style={styles.name}>{item.name}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="location" size={14} color={AppColors.textSecondary} />
            <Text style={styles.meta}>{item.location}</Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="trending-up" size={14} color={AppColors.secondary} />
            <Text style={styles.level}>{levelToDisplay(item.level, t)}</Text>
          </View>
          <View style={styles.row}>
            <View style={styles.membersRow}>
              <Ionicons name="people" size={16} color={AppColors.primary} />
              <Text style={styles.members}>{item.memberCount || 0} {t("groupList.card.members")}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={AppColors.gray500} />
          </View>
        </View>
      </TouchableOpacity>

      {showDeleteIcon && (
        <TouchableOpacity
          style={styles.deleteIcon}
          onPress={() => onDelete(item._id, item.name)}
          activeOpacity={0.7}
        >
          <Ionicons name="trash-outline" size={22} color={AppColors.error} />
        </TouchableOpacity>
      )}

      {!showDeleteIcon && (
        <TouchableOpacity
          style={[
            styles.joinButton,
            { backgroundColor: buttonConfig.bgColor, borderColor: buttonConfig.borderColor }
          ]}
          onPress={() => onToggleJoin(item._id, item.status)}
          activeOpacity={buttonConfig.disabled ? 1 : 0.8}
          disabled={buttonConfig.disabled}
        >
          <Ionicons
            name={buttonConfig.icon}
            size={18}
            color={buttonConfig.color}
          />
          <Text style={[styles.joinButtonText, { color: buttonConfig.color }]}>
            {buttonConfig.text}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(204, 250, 190, 0.90)',
    borderRadius: AppSizes.radiusLg,
    padding: AppSizes.md,
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: AppColors.secondary,
  },
  cardTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: AppSizes.sm,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: AppSizes.radiusMd,
    marginRight: AppSizes.md,
    borderWidth: 2,
    borderColor: AppColors.primary,
  },
  imagePlaceholder: {
    backgroundColor: AppColors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBody: {
    flex: 1,
  },
  name: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  meta: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
  },
  level: {
    fontSize: AppFonts.sm,
    color: AppColors.secondary,
    fontWeight: AppFonts.semiBold,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: AppSizes.xs,
  },
  membersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  members: {
    color: AppColors.primary,
    fontWeight: AppFonts.semiBold,
    fontSize: AppFonts.sm,
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: AppSizes.sm,
    paddingHorizontal: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    borderWidth: 1.5,
    borderColor: AppColors.secondary,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    gap: 6,
  },
  joinButtonText: {
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.semiBold,
    color: AppColors.secondary,
  },
  deleteIcon: {
    position: 'absolute',
    top: AppSizes.sm,
    right: AppSizes.sm,
    padding: AppSizes.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: AppSizes.radiusSm,
    shadowColor: AppColors.error,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
});

export default GroupCard;
