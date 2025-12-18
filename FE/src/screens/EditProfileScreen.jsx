import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  StyleSheet,
  Modal,
  Text,
  SafeAreaView,
} from "react-native";
import { Typography } from "../components/ui/Typography";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { useNavigation } from "@react-navigation/native";
import { styles as authStyles } from "../styles/authStyles";
import useForm from "../hooks/useForm";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import userService from "../services/userService";
import { useTranslation } from "react-i18next";
import { levelToServer, levelToDisplay } from "../utils/levelMapping";
import { useSelector } from "react-redux";
import { getTheme } from "../constants/theme";

export default function EditProfileScreen() {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [badmintonLevel, setBadmintonLevel] = useState("");
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);

  const badmintonLevels = [
    { key: "beginner", label: t("editProfile.badmintonLevels.beginner") },
    { key: "intermediate", label: t("editProfile.badmintonLevels.intermediate") },
    { key: "good", label: t("editProfile.badmintonLevels.good") },
    { key: "excellent", label: t("editProfile.badmintonLevels.excellent") },
    { key: "professional", label: t("editProfile.badmintonLevels.professional") },
  ];

  useEffect(() => {
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const response = await userService.getProfile();
      if (response.success && response.user) {
        const userData = response.user;
        setCurrentUser(userData);
        handleChange("fullName")(userData.fullName || "");
        handleChange("username")(userData.username || "");
        handleChange("phone")(userData.phone || "");
        handleChange("email")(userData.email || "");
        setAvatar(userData.avatar || null);
        // Convert server level (Vietnamese) to display level (current language)
        setBadmintonLevel(userData.level ? levelToDisplay(userData.level, t) : "");

        await AsyncStorage.setItem("user", JSON.stringify(userData));
      }
    } catch (error) {
      console.error("Failed to load user:", error);
      Alert.alert(t("common.error"), t("editProfile.messages.loadFailed"));
    }
  };

  const validateEditProfile = (values) => {
    const newErrors = {};

    if (!values.fullName.trim()) {
      newErrors.fullName = t("editProfile.validation.fullNameRequired");
    } else if (values.fullName.trim().length < 3) {
      newErrors.fullName = t("editProfile.validation.fullNameMinLength");
    } else if (values.fullName.trim().length > 100) {
      newErrors.fullName = t("editProfile.validation.fullNameMaxLength");
    }

    if (!values.username.trim()) {
      newErrors.username = t("editProfile.validation.usernameRequired");
    } else if (values.username.trim().length < 3) {
      newErrors.username = t("editProfile.validation.usernameMinLength");
    } else if (values.username.trim().length > 50) {
      newErrors.username = t("editProfile.validation.usernameMaxLength");
    }

    const cleanPhone = values.phone.replace(/[\s\-\(\)]/g, "");
    const phoneRegex = /^(\+84|0)[3|5|7|8|9][0-9]{8}$/;
    if (values.phone.trim() && !phoneRegex.test(cleanPhone)) {
      newErrors.phone = t("editProfile.validation.phoneInvalid");
    }

    return newErrors;
  };

  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm(
      { fullName: "", username: "", phone: "", email: "" },
      validateEditProfile
    );

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert(t("common.error"), t("editProfile.avatar.permissionDenied"));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleBadmintonLevelSelect = (level) => {
    setBadmintonLevel(level);
  };

  const onSubmit = async (formData) => {
    setIsLoading(true);
    try {
      if (!badmintonLevel) {
        Alert.alert(t("common.error"), t("editProfile.validation.levelRequired"));
        setIsLoading(false);
        return;
      }

      let avatarUrl = avatar;

      // Upload avatar to Cloudinary if it's a local file URI
      if (avatar && avatar.startsWith("file://")) {
        try {
          const uploadResponse = await userService.uploadAvatar(avatar);
          if (uploadResponse.success && uploadResponse.imageUrl) {
            avatarUrl = uploadResponse.imageUrl;
          }
        } catch (uploadError) {
          console.error("Avatar upload error:", uploadError);
          Alert.alert(t("common.error"), t("editProfile.avatar.uploadError"));
          setIsLoading(false);
          return;
        }
      }

      const updateData = {
        fullName: formData.fullName.trim(),
        username: formData.username.trim(),
        phone: formData.phone.replace(/[\s\-\(\)]/g, ""),
        avatar: avatarUrl,
        level: levelToServer(badmintonLevel, t), // Convert to server value (Vietnamese)
      };

      const response = await userService.updateProfile(updateData);

      if (response.success && response.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.user));

        Alert.alert(t("common.success"), t("editProfile.messages.updateSuccess"), [
          { text: t("common.ok"), onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert(t("common.error"), t("editProfile.messages.updateFailed"));
      }
    } catch (error) {
      console.error("Update profile error:", error);
      const errorMessage =
        error.response?.data?.message ||
        t("editProfile.messages.updateFailed");
      Alert.alert(t("common.error"), errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#2D6A4F" }}>
      <LinearGradient
        colors={["#C9FF94", "#7CB342", "#2D6A4F"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.titleWrap}>
          <Text style={styles.headerTitle}>{t("editProfile.title")}</Text>
        </View>

        <View style={styles.placeholder} />
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ImageBackground
          source={theme.backgroundImage}
          style={authStyles.background}
          resizeMode="cover"
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <TouchableOpacity
              style={styles.avatarContainer}
              onPress={pickImage}
            >
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons name="person" size={60} color="#5F8F3C" />
                </View>
              )}
              <View style={styles.cameraIconContainer}>
                <Ionicons name="camera" size={20} color="#FFF" />
              </View>
            </TouchableOpacity>
            <Typography variant="smallText" style={[authStyles.smallTextCenter, { color: theme.textPrimary }]}>
              {t("editProfile.avatar.tapToChange")}
            </Typography>

            <Input
              ref={inputRefs.fullName}
              label={
                <View style={styles.labelWithIcon}>
                  <Ionicons name="person-outline" size={16} color="#5F8F3C" />
                  <Text style={[styles.labelText, { color: theme.textPrimary }]}>{t("editProfile.labels.fullName")}</Text>
                </View>
              }
              placeholder={t("editProfile.placeholders.fullName")}
              value={values.fullName}
              onChangeText={handleChange("fullName")}
              rightIcon={
                <Ionicons name="create-outline" size={18} color="#999" />
              }
            />
            {errors.fullName && (
              <Typography variant="smallText" style={authStyles.errorText}>
                {errors.fullName}
              </Typography>
            )}

            <Input
              label={
                <View style={styles.labelWithIcon}>
                  <Ionicons name="at-outline" size={16} color="#5F8F3C" />
                  <Text style={[styles.labelText, { color: theme.textPrimary }]}>{t("editProfile.labels.username")}</Text>
                </View>
              }
              placeholder={t("editProfile.placeholders.username")}
              value={values.username}
              onChangeText={handleChange("username")}
              rightIcon={
                <Ionicons name="create-outline" size={18} color="#999" />
              }
            />
            {errors.username && (
              <Typography variant="smallText" style={authStyles.errorText}>
                {errors.username}
              </Typography>
            )}

            <Input
              label={
                <View style={styles.labelWithIcon}>
                  <Ionicons name="call-outline" size={16} color="#5F8F3C" />
                  <Text style={[styles.labelText, { color: theme.textPrimary }]}>{t("editProfile.labels.phone")}</Text>
                </View>
              }
              placeholder={t("editProfile.placeholders.phone")}
              value={values.phone}
              onChangeText={handleChange("phone")}
              keyboardType="phone-pad"
              rightIcon={
                <Ionicons name="create-outline" size={18} color="#999" />
              }
            />
            {errors.phone && (
              <Typography variant="smallText" style={authStyles.errorText}>
                {errors.phone}
              </Typography>
            )}

            <Input
              label={
                <View style={styles.labelWithIcon}>
                  <Ionicons name="mail-outline" size={16} color="#999" />
                  <Text style={[styles.labelText, { color: "#999" }]}>
                    {t("editProfile.labels.email")}
                  </Text>
                </View>
              }
              placeholder={t("editProfile.placeholders.email")}
              value={values.email}
              editable={false}
              style={styles.disabledInput}
              rightIcon={
                <Ionicons name="lock-closed-outline" size={18} color="#999" />
              }
            />

            <View style={styles.labelWithIcon}>
              <Ionicons name="trophy-outline" size={16} color="#5F8F3C" />
              <Text style={[styles.labelText, { color: theme.textPrimary }]}>{t("editProfile.labels.badmintonLevel")}</Text>
            </View>
            <TouchableOpacity
              style={styles.dropdownInput}
              onPress={() => setShowLevelDropdown(true)}
            >
              <Text
                style={
                  badmintonLevel
                    ? styles.dropdownText
                    : styles.dropdownPlaceholder
                }
              >
                {badmintonLevel || t("editProfile.placeholders.selectLevel")}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#5F8F3C" />
            </TouchableOpacity>

            <Button
              title={isLoading ? t("editProfile.buttons.saving") : t("editProfile.buttons.save")}
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}
              style={{
                backgroundColor: theme.primary,
              }}
            />
          </ScrollView>
        </ImageBackground>
      </KeyboardAvoidingView>

      <Modal
        visible={showLevelDropdown}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowLevelDropdown(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowLevelDropdown(false)}
        >
          <View style={styles.dropdownModal}>
            <View style={styles.dropdownHeader}>
              <Text style={styles.dropdownHeaderTitle}>{t("editProfile.levelModal.title")}</Text>
              <TouchableOpacity onPress={() => setShowLevelDropdown(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            {badmintonLevels.map((level) => (
              <TouchableOpacity
                key={level.key}
                style={[
                  styles.dropdownOption,
                  badmintonLevel === level.label && styles.dropdownOptionSelected,
                ]}
                onPress={() => {
                  handleBadmintonLevelSelect(level.label);
                  setShowLevelDropdown(false);
                }}
              >
                <Text
                  style={[
                    styles.dropdownOptionText,
                    badmintonLevel === level.label &&
                      styles.dropdownOptionTextSelected,
                  ]}
                >
                  {level.label}
                </Text>
                {badmintonLevel === level.label && (
                  <Ionicons name="checkmark-circle" size={24} color="#5F8F3C" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 68,
    paddingHorizontal: 16,
    paddingTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#0D532B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  titleWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  avatarContainer: {
    alignSelf: "center",
    marginBottom: 8,
    position: "relative",
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#5F8F3C",
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#5F8F3C",
  },
  cameraIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#5F8F3C",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFF",
  },
  dropdownInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#5F8F3C",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
    backgroundColor: "#FFF",
  },
  dropdownText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownPlaceholder: {
    fontSize: 16,
    color: "#999",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  dropdownModal: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34,
    maxHeight: "50%",
  },
  dropdownHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  dropdownHeaderTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  dropdownOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  dropdownOptionSelected: {
    backgroundColor: "#E8F5E9",
  },
  dropdownOptionText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownOptionTextSelected: {
    fontWeight: "600",
    color: "#5F8F3C",
  },
  labelWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  labelText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  disabledInput: {
    backgroundColor: "#F5F5F5",
    color: "#999",
  },
});
