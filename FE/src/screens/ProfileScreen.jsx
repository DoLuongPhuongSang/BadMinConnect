import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
  Alert,
  Modal,
  Switch,
} from "react-native";
import React, { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch } from "react-redux";
import { changeToken } from "../../store/reducers/authReducer";
import { authService } from "../services/authService";
import { AppColors, AppSizes, AppFonts } from "../constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { useSelector } from "react-redux";
import { toggleDarkMode } from "../../store/reducers/uiReducer";
import i18n from "../localization/i18n";
import { useTranslation } from "react-i18next";
import { levelToDisplay } from "../utils/levelMapping";

const ProfileScreen = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const darkMode = useSelector((state) => state.ui.darkMode);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState("vi");

  useEffect(() => {
    loadUserData();
    loadSettings();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadUserData();
    }, [])
  );

  const loadUserData = async () => {
    try {
      const userString = await AsyncStorage.getItem("user");
      if (userString) {
        const userData = JSON.parse(userString);
        setUser(userData);
      }
    } catch (error) {
      console.error("Failed to load user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = async () => {
    try {
      const savedDarkMode = await AsyncStorage.getItem("darkMode");
      const savedNotifications = await AsyncStorage.getItem("notifications");
      const savedLanguage = await AsyncStorage.getItem("language");

      if (savedDarkMode !== null) {
        dispatch(toggleDarkMode(savedDarkMode === "true"));
      }

      if (savedNotifications !== null)
        setNotificationsEnabled(savedNotifications === "true");

      if (savedLanguage !== null) setSelectedLanguage(savedLanguage);
    } catch (error) {
      console.error("Failed to load settings:", error);
    }
  };

  const handleEditProfile = () => {
    navigation.navigate("EditProfileScreen");
  };

  const handleChangePassword = () => {
    navigation.navigate("ChangePasswordScreen");
  };

  const handleToggleDarkMode = async (value) => {
    dispatch(toggleDarkMode(value));
    await AsyncStorage.setItem("darkMode", value.toString());
  };

  const handleToggleNotifications = async (value) => {
    setNotificationsEnabled(value);
    await AsyncStorage.setItem("notifications", value.toString());
  };

  const handleSelectLanguage = async (lang) => {
    await i18n.changeLanguage(lang);
    await AsyncStorage.setItem("LANGUAGE", lang);
    setSelectedLanguage(lang);
    setLanguageModalVisible(false);
    Alert.alert(
      "Thông báo",
      "Ngôn ngữ sẽ được áp dụng sau khi khởi động lại app"
    );
  };

  // Theme values derived from darkMode (used for dynamic styling)
  const theme = {
    headerBg: darkMode ? "rgba(20, 20, 20, 0.15)" : "rgba(204, 250, 190, 0.85)",
    sectionBg: darkMode
      ? "rgba(20, 20, 20, 0.15)"
      : "rgba(204, 250, 190, 0.85)",
    cardBg: darkMode ? "rgba(20, 20, 20, 0.15)" : AppColors.white,
    textPrimary: darkMode ? "#FFFFFF" : AppColors.textPrimary,
    textSecondary: darkMode ? "#99A1AF" : AppColors.textSecondary,
    iconBg: darkMode ? AppColors.primaryDark : AppColors.secondary,
  };

  const handleLogout = async () => {
    Alert.alert(t("profile.logout.title"), t("profile.logout.message"), [
      {
        text: t("common.cancel"),
        style: "cancel",
      },
      {
        text: t("profile.logout.button"),
        style: "destructive",
        onPress: async () => {
          try {
            await authService.logout();
            dispatch(changeToken(false));
          } catch (error) {
            console.error("Logout error:", error);
            dispatch(changeToken(false));
          }
        },
      },
    ]);
  };

  const menuItems = [
    {
      icon: "person-outline",
      label: t("profile.account.editProfile"),
      onPress: handleEditProfile,
    },
    {
      icon: "key-outline",
      label: t("profile.account.changePassword"),
      onPress: handleChangePassword,
    },
  ];

  const settingsItems = [
    {
      icon: "moon-outline",
      label: t("profile.settings.darkMode"),
      type: "toggle",
      value: darkMode,
      onToggle: handleToggleDarkMode,
    },
    {
      icon: "notifications-outline",
      label: t("profile.settings.notifications"),
      type: "toggle",
      value: notificationsEnabled,
      onToggle: handleToggleNotifications,
    },
    {
      icon: "language-outline",
      label: t("profile.settings.language"),
      type: "navigate",
      value: t(`profile.languages.${selectedLanguage}`),
      onPress: () => setLanguageModalVisible(true),
    },
  ];

  const otherItems = [
    {
      icon: "shield-checkmark-outline",
      label: t("profile.other.security"),
      onPress: () =>
        Alert.alert(t("common.notification"), "Tính năng đang phát triển"),
    },
    {
      icon: "help-circle-outline",
      label: t("profile.other.help"),
      onPress: () =>
        Alert.alert(t("common.notification"), "Tính năng đang phát triển"),
    },
    {
      icon: "information-circle-outline",
      label: t("profile.other.about"),
      onPress: () =>
        Alert.alert("BadminConnect", t("profile.other.aboutContent")),
    },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t("common.loading")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../images/background.png")}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
            <View style={styles.avatarContainer}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons
                    name="person"
                    size={AppSizes.iconXl * 2}
                    color={AppColors.primary}
                  />
                </View>
              )}
            </View>

            <Text style={styles.name}>
              {user?.fullName || user?.username || t("profile.defaultUser")}
            </Text>
            <Text style={styles.email}>{user?.email || ""}</Text>

            {user?.level && user.level !== "Chưa xếp loại" && (
              <View style={styles.badgeContainer}>
                <Ionicons
                  name="trophy-outline"
                  size={AppSizes.iconSm}
                  color={AppColors.primary}
                />
                <Text style={styles.badgeText}>
                  {levelToDisplay(user.level, t)}
                </Text>
              </View>
            )}

            {user?.phone && (
              <View style={styles.phoneContainer}>
                <Ionicons
                  name="call-outline"
                  size={AppSizes.iconSm}
                  color={AppColors.textSecondary}
                />
                <Text style={styles.phone}>{user.phone}</Text>
              </View>
            )}
          </View>

          <View
            style={[
              styles.statsContainer,
              { backgroundColor: theme.sectionBg },
            ]}
          >
            <View style={styles.statItem}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>
                {t("profile.stats.bookedCourts")}
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>{t("profile.stats.matches")}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>{t("profile.stats.friends")}</Text>
            </View>
          </View>

          <View
            style={[styles.menuSection, { backgroundColor: theme.sectionBg }]}
          >
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              {t("profile.sections.account")}
            </Text>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.menuItem}
                onPress={item.onPress}
                activeOpacity={0.7}
              >
                <View style={styles.menuItemLeft}>
                  <View
                    style={[
                      styles.menuIconContainer,
                      { backgroundColor: theme.iconBg },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={AppSizes.iconMd}
                      color={AppColors.white}
                    />
                  </View>
                  <Text
                    style={[styles.menuLabel, { color: theme.textPrimary }]}
                  >
                    {item.label}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={AppSizes.iconSm}
                  color={AppColors.gray500}
                />
              </TouchableOpacity>
            ))}
          </View>

          <View
            style={[styles.menuSection, { backgroundColor: theme.sectionBg }]}
          >
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Cài đặt
            </Text>
            {settingsItems.map((item, index) => (
              <View key={index} style={styles.menuItem}>
                <View style={styles.menuItemLeft}>
                  <View
                    style={[
                      styles.menuIconContainer,
                      { backgroundColor: theme.iconBg },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={AppSizes.iconMd}
                      color={AppColors.white}
                    />
                  </View>
                  <Text
                    style={[styles.menuLabel, { color: theme.textPrimary }]}
                  >
                    {item.label}
                  </Text>
                </View>
                {item.type === "toggle" ? (
                  <Switch
                    value={item.value}
                    onValueChange={item.onToggle}
                    trackColor={{
                      false: AppColors.gray300,
                      true: AppColors.primaryLight,
                    }}
                    thumbColor={
                      item.value ? AppColors.primary : AppColors.gray100
                    }
                  />
                ) : (
                  <TouchableOpacity
                    onPress={item.onPress}
                    style={styles.languageButton}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.languageValue,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {item.value}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={AppSizes.iconSm}
                      color={AppColors.gray500}
                    />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>

          <View
            style={[styles.menuSection, { backgroundColor: theme.sectionBg }]}
          >
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Khác
            </Text>
            {otherItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.menuItem}
                onPress={item.onPress}
                activeOpacity={0.7}
              >
                <View style={styles.menuItemLeft}>
                  <View
                    style={[
                      styles.menuIconContainer,
                      { backgroundColor: theme.iconBg },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={AppSizes.iconMd}
                      color={AppColors.white}
                    />
                  </View>
                  <Text
                    style={[styles.menuLabel, { color: theme.textPrimary }]}
                  >
                    {item.label}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={AppSizes.iconSm}
                  color={AppColors.gray500}
                />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons
              name="log-out-outline"
              size={AppSizes.iconMd}
              color={AppColors.error}
            />
            <Text style={styles.logoutText}>{t("profile.logout.button")}</Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>{t("profile.footer.version")}</Text>
            <Text style={styles.footerText}>
              {t("profile.footer.copyright")}
            </Text>
          </View>
        </ScrollView>
      </ImageBackground>

      <Modal
        visible={languageModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {t("profile.languageModal.title")}
              </Text>
              <TouchableOpacity onPress={() => setLanguageModalVisible(false)}>
                <Ionicons
                  name="close"
                  size={24}
                  color={AppColors.textPrimary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <TouchableOpacity
                style={[
                  styles.languageOption,
                  selectedLanguage === "vi" && styles.languageOptionSelected,
                ]}
                onPress={() => handleSelectLanguage("vi")}
              >
                <Text style={styles.languageOptionText}>
                  {t("profile.languages.vi")}
                </Text>
                {selectedLanguage === "vi" && (
                  <Ionicons
                    name="checkmark-circle"
                    size={24}
                    color={AppColors.secondary}
                  />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.languageOption,
                  selectedLanguage === "en" && styles.languageOptionSelected,
                ]}
                onPress={() => handleSelectLanguage("en")}
              >
                <Text style={styles.languageOptionText}>
                  {t("profile.languages.en")}
                </Text>
                {selectedLanguage === "en" && (
                  <Ionicons
                    name="checkmark-circle"
                    size={24}
                    color={AppColors.secondary}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  backgroundImage: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    // backgroundColor: "rgba(204, 250, 190, 0.85)",
    alignItems: "center",
    paddingTop: AppSizes.xxl,
    paddingBottom: AppSizes.xl,
    marginBottom: AppSizes.md,
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarContainer: {
    marginBottom: AppSizes.lg,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: AppColors.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: AppColors.secondaryLight,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: AppColors.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  name: {
    fontSize: AppFonts.xxxl,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.xs,
  },
  email: {
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
    marginBottom: AppSizes.sm,
  },
  phoneContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppSizes.xs,
  },
  phone: {
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(204, 250, 190, 0.85)",
    paddingVertical: AppSizes.xl,
    marginBottom: AppSizes.md,
    justifyContent: "space-around",
    alignItems: "center",
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    fontSize: AppFonts.xxxl,
    fontWeight: AppFonts.bold,
    color: AppColors.primary,
    marginBottom: AppSizes.xs,
  },
  statLabel: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: AppColors.gray300,
  },
  menuSection: {
    backgroundColor: "rgba(204, 250, 190, 0.85)",
    marginBottom: AppSizes.md,
    paddingVertical: AppSizes.sm,
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: AppSizes.lg,
    paddingHorizontal: AppSizes.lg,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray200,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppSizes.md,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppColors.secondary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: AppColors.primaryDark,
    shadowColor: AppColors.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  menuLabel: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 243, 224, 0.90)",
    paddingVertical: AppSizes.lg,
    marginHorizontal: AppSizes.lg,
    marginBottom: AppSizes.xl,
    borderRadius: AppSizes.radiusMd,
    gap: AppSizes.sm,
    borderWidth: 2,
    borderColor: AppColors.error,
    shadowColor: AppColors.error,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutText: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.error,
  },
  footer: {
    alignItems: "center",
    paddingVertical: AppSizes.xl,
    gap: AppSizes.xs,
  },
  footerText: {
    fontSize: AppFonts.xs,
    color: AppColors.textSecondary,
  },
  languageButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppSizes.xs,
  },
  languageValue: {
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: AppSizes.radiusLg,
    borderTopRightRadius: AppSizes.radiusLg,
    paddingBottom: AppSizes.xxl,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.lg,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray200,
  },
  modalTitle: {
    fontSize: AppFonts.xl,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
  },
  modalBody: {
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.xl,
  },
  inputGroup: {
    marginBottom: AppSizes.lg,
  },
  inputLabel: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.medium,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: AppColors.gray300,
    borderRadius: AppSizes.radiusMd,
    paddingHorizontal: AppSizes.md,
    paddingVertical: AppSizes.md,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    backgroundColor: AppColors.white,
  },
  inputDisabled: {
    backgroundColor: AppColors.gray100,
    color: AppColors.textSecondary,
  },
  inputHint: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginTop: AppSizes.xs,
  },
  modalFooter: {
    flexDirection: "row",
    gap: AppSizes.md,
    paddingHorizontal: AppSizes.lg,
  },
  modalButton: {
    flex: 1,
    paddingVertical: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    alignItems: "center",
  },
  modalButtonCancel: {
    backgroundColor: AppColors.gray200,
  },
  modalButtonSave: {
    backgroundColor: AppColors.primary,
  },
  modalButtonTextCancel: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
  },
  modalButtonTextSave: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.white,
  },
  languageOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: AppSizes.lg,
    paddingHorizontal: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    marginBottom: AppSizes.sm,
    backgroundColor: AppColors.gray100,
    borderWidth: 1,
    borderColor: AppColors.gray300,
  },
  languageOptionSelected: {
    backgroundColor: AppColors.accent,
    borderWidth: 2,
    borderColor: AppColors.secondary,
    shadowColor: AppColors.secondary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  languageOptionText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.medium,
    color: AppColors.textPrimary,
  },
  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AppColors.accent,
    paddingHorizontal: AppSizes.md,
    paddingVertical: AppSizes.xs,
    borderRadius: AppSizes.radiusSm,
    gap: AppSizes.xs,
    marginBottom: AppSizes.sm,
  },
  badgeText: {
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.semiBold,
    color: AppColors.primary,
  },
});
