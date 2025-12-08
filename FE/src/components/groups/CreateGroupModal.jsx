import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppColors, AppSizes, AppFonts } from '../../constants/theme';

const CreateGroupModal = ({
  visible,
  onClose,
  onSubmit,
  groupName,
  setGroupName,
  groupLocation,
  setGroupLocation,
  groupLevel,
  setGroupLevel,
  formErrors,
  setFormErrors,
}) => {
  const groupLevels = ['Mới bắt đầu', 'Trung bình', 'Khá', 'Giỏi', 'Chuyên nghiệp'];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Tạo nhóm mới</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={AppColors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Tên nhóm *</Text>
              <TextInput
                style={[styles.input, formErrors.name && styles.inputError]}
                placeholder="Nhập tên nhóm cầu lông..."
                placeholderTextColor={AppColors.textSecondary}
                value={groupName}
                onChangeText={(text) => {
                  setGroupName(text);
                  if (formErrors.name) {
                    setFormErrors({ ...formErrors, name: undefined });
                  }
                }}
              />
              {formErrors.name && (
                <Text style={styles.errorText}>{formErrors.name}</Text>
              )}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Địa điểm *</Text>
              <TextInput
                style={[styles.input, formErrors.location && styles.inputError]}
                placeholder="Nhập địa điểm..."
                placeholderTextColor={AppColors.textSecondary}
                value={groupLocation}
                onChangeText={(text) => {
                  setGroupLocation(text);
                  if (formErrors.location) {
                    setFormErrors({ ...formErrors, location: undefined });
                  }
                }}
              />
              {formErrors.location && (
                <Text style={styles.errorText}>{formErrors.location}</Text>
              )}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Trình độ</Text>
              <View style={styles.levelSelector}>
                {groupLevels.map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.levelOption,
                      groupLevel === level && styles.levelOptionActive,
                    ]}
                    onPress={() => setGroupLevel(level)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.levelOptionText,
                        groupLevel === level && styles.levelOptionTextActive,
                      ]}
                    >
                      {level}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={onSubmit}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[AppColors.secondaryLight, AppColors.secondary]}
                style={styles.submitButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.submitButtonText}>Tạo nhóm</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    maxHeight: '80%',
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
  formGroup: {
    marginBottom: AppSizes.lg,
  },
  label: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.sm,
  },
  input: {
    backgroundColor: AppColors.gray50,
    borderWidth: 1,
    borderColor: AppColors.gray300,
    borderRadius: AppSizes.radiusMd,
    paddingHorizontal: AppSizes.md,
    paddingVertical: AppSizes.sm,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
  },
  inputError: {
    borderColor: AppColors.error,
  },
  errorText: {
    fontSize: AppFonts.sm,
    color: AppColors.error,
    marginTop: AppSizes.xs,
  },
  levelSelector: {
    flexDirection: 'row',
    gap: AppSizes.sm,
  },
  levelOption: {
    flex: 1,
    paddingVertical: AppSizes.sm,
    paddingHorizontal: AppSizes.xs,
    borderRadius: AppSizes.radiusMd,
    borderWidth: 1,
    borderColor: AppColors.gray300,
    backgroundColor: AppColors.white,
    alignItems: 'center',
  },
  levelOptionActive: {
    backgroundColor: AppColors.secondary,
    borderColor: AppColors.secondary,
  },
  levelOptionText: {
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textSecondary,
  },
  levelOptionTextActive: {
    color: AppColors.white,
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    borderTopWidth: 1,
    borderTopColor: AppColors.gray200,
    gap: AppSizes.md,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    borderWidth: 1,
    borderColor: AppColors.gray400,
    backgroundColor: AppColors.white,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textSecondary,
  },
  submitButton: {
    flex: 1,
    borderRadius: AppSizes.radiusMd,
    overflow: 'hidden',
  },
  submitButtonGradient: {
    paddingVertical: AppSizes.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.bold,
    color: AppColors.white,
  },
});

export default CreateGroupModal;
