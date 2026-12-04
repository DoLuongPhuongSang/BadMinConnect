import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppColors, AppSizes, AppFonts } from '../../constants/theme';
import { useTranslation } from 'react-i18next';
import { levelToDisplay } from '../../utils/levelMapping';

const GroupDetailModal = ({
  visible,
  onClose,
  group,
  onJoinRequest,
  onCancelRequest,
  onChatGroup,
  onViewMembers,
  onGroupSettings,
  onLeaveGroup,
}) => {
  const { t } = useTranslation();

  if (!group) return null;

  const isAdmin = group.role === "admin" || group.role === "owner";

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{group.name}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={AppColors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            {group.image ? (
              <Image source={{ uri: group.image }} style={styles.detailImage} />
            ) : (
              <View style={[styles.detailImage, styles.imagePlaceholder]}>
                <Ionicons name="images-outline" size={64} color={AppColors.gray400} />
              </View>
            )}

            <View style={styles.detailSection}>
              <View style={styles.detailRow}>
                <Ionicons name="location" size={20} color={AppColors.secondary} />
                <Text style={styles.detailLabel}>{t("groupList.modal.location")}</Text>
                <Text style={styles.detailValue}>{group.location}</Text>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="trending-up" size={20} color={AppColors.secondary} />
                <Text style={styles.detailLabel}>{t("groupList.modal.level")}</Text>
                <Text style={styles.detailValue}>{levelToDisplay(group.level, t)}</Text>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="people" size={20} color={AppColors.secondary} />
                <Text style={styles.detailLabel}>{t("groupList.modal.members")}</Text>
                <Text style={styles.detailValue}>{group.memberCount || 0} {t("groupList.modal.people")}</Text>
              </View>
            </View>

            <View style={styles.detailSection}>
              <Text style={styles.sectionTitle}>{t("groupList.modal.description")}</Text>
              <Text style={styles.description}>{group.description}</Text>
            </View>

            {group.admins && group.admins.length > 0 && (
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>{t("groupList.modal.admins")}</Text>
                {group.admins.map((admin, index) => (
                  <View key={index} style={styles.adminRow}>
                    <Ionicons name="shield-checkmark" size={18} color={AppColors.secondary} />
                    <Text style={styles.adminName}>{admin}</Text>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          <View style={styles.modalFooter}>
            {group.status === 'none' && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={onJoinRequest}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[AppColors.secondaryLight, AppColors.secondary]}
                  style={styles.actionButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="add-circle" size={22} color={AppColors.white} />
                  <Text style={styles.actionButtonText}>{t("groupList.modal.joinRequest")}</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}

            {group.status === 'pending' && (
              <>
                <View style={styles.pendingContainer}>
                  <Ionicons name="time-outline" size={24} color={AppColors.warning} />
                  <Text style={styles.pendingText}>{t("groupList.modal.pendingMessage")}</Text>
                </View>
                <TouchableOpacity
                  style={styles.actionButtonDanger}
                  onPress={onCancelRequest}
                  activeOpacity={0.8}
                >
                  <Ionicons name="close-circle-outline" size={22} color={AppColors.error} />
                  <Text style={styles.actionButtonDangerText}>{t("groupList.modal.cancelRequest")}</Text>
                </TouchableOpacity>
              </>
            )}

            {group.status === 'joined' && (
              <>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={onChatGroup}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={[AppColors.secondaryLight, AppColors.secondary]}
                    style={styles.actionButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Ionicons name="chatbubbles" size={22} color={AppColors.white} />
                    <Text style={styles.actionButtonText}>{t("groupList.modal.chatGroup")}</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionButtonSecondary}
                  onPress={onViewMembers}
                  activeOpacity={0.8}
                >
                  <Ionicons name="people" size={22} color={AppColors.secondary} />
                  <Text style={styles.actionButtonSecondaryText}>{t("groupList.modal.viewMembers")}</Text>
                </TouchableOpacity>

                {isAdmin && onGroupSettings && (
                  <TouchableOpacity
                    style={styles.actionButtonSecondary}
                    onPress={onGroupSettings}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="settings" size={22} color={AppColors.secondary} />
                    <Text style={styles.actionButtonSecondaryText}>{t("groupList.modal.groupSettings")}</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.actionButtonDanger}
                  onPress={onLeaveGroup}
                  activeOpacity={0.8}
                >
                  <Ionicons name="exit-outline" size={22} color={AppColors.error} />
                  <Text style={styles.actionButtonDangerText}>{t("groupList.modal.leaveGroup")}</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: AppSizes.radiusXl,
    borderTopRightRadius: AppSizes.radiusXl,
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray200,
  },
  modalTitle: {
    fontSize: AppFonts.xl,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
  },
  closeButton: {
    padding: AppSizes.xs,
  },
  modalBody: {
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
  },
  detailImage: {
    width: '100%',
    height: 200,
    borderRadius: AppSizes.radiusMd,
    marginBottom: AppSizes.lg,
    borderWidth: 2,
    borderColor: AppColors.secondary,
  },
  imagePlaceholder: {
    backgroundColor: AppColors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailSection: {
    marginBottom: AppSizes.lg,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: AppSizes.sm,
    gap: AppSizes.sm,
  },
  detailLabel: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textSecondary,
  },
  detailValue: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    flex: 1,
  },
  sectionTitle: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.sm,
  },
  description: {
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
    lineHeight: 22,
  },
  adminRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSizes.sm,
    paddingVertical: AppSizes.xs,
  },
  adminName: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    fontWeight: AppFonts.medium,
  },
  modalFooter: {
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    borderTopWidth: 1,
    borderTopColor: AppColors.gray200,
    gap: AppSizes.sm,
  },
  actionButton: {
    borderRadius: AppSizes.radiusMd,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    flexDirection: 'row',
    paddingVertical: AppSizes.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: AppSizes.sm,
  },
  actionButtonText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.bold,
    color: AppColors.white,
  },
  actionButtonSecondary: {
    flexDirection: 'row',
    paddingVertical: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    borderWidth: 1.5,
    borderColor: AppColors.secondary,
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: AppSizes.sm,
  },
  actionButtonSecondaryText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.secondary,
  },
  actionButtonDanger: {
    flexDirection: 'row',
    paddingVertical: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    borderWidth: 1.5,
    borderColor: AppColors.error,
    backgroundColor: 'rgba(244, 67, 54, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: AppSizes.sm,
  },
  actionButtonDangerText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.error,
  },
  pendingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: AppSizes.lg,
    gap: AppSizes.sm,
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
    borderRadius: AppSizes.radiusMd,
    borderWidth: 1,
    borderColor: AppColors.warning,
  },
  pendingText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.warning,
  },
});

export default GroupDetailModal;
