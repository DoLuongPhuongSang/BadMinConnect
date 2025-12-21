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
  Text,
  SafeAreaView,
  TextInput,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppColors, AppSizes, AppFonts } from "../constants/theme";
import AppButton from "../components/AppButton";
import groupService from "../services/groupService";
import { useTranslation } from "react-i18next";
import { levelToServer, levelToDisplay, getLevelOptions } from "../utils/levelMapping";
import { useSelector } from "react-redux";
import { getTheme } from "../constants/theme";
import { styles as authStyles } from "../styles/authStyles";

export default function GroupSettingsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { group } = route.params || {};
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const [isLoading, setIsLoading] = useState(false);
  const [groupImage, setGroupImage] = useState(group?.image || null);
  const [groupName, setGroupName] = useState(group?.name || "");
  const [description, setDescription] = useState(group?.description || "");
  const [location, setLocation] = useState(group?.location || "");
  const [level, setLevel] = useState(group?.level ? levelToDisplay(group.level, t) : null);
  const [errors, setErrors] = useState({});

  const levels = getLevelOptions(t);

  // Initialize level if not set
  React.useEffect(() => {
    if (!level && levels.length > 0) {
      setLevel(levels[0]);
    }
  }, [levels]);

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert(t("common.error"), t("groupSettings.alerts.permissionDenied"));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setGroupImage(result.assets[0].uri);
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!groupName.trim()) {
      newErrors.name = t("groupSettings.validation.nameRequired");
    } else if (groupName.trim().length < 3) {
      newErrors.name = t("groupSettings.validation.nameMinLength");
    } else if (groupName.trim().length > 100) {
      newErrors.name = t("groupSettings.validation.nameMaxLength");
    }

    if (!location.trim()) {
      newErrors.location = t("groupSettings.validation.locationRequired");
    }

    if (description.trim().length > 500) {
      newErrors.description = t("groupSettings.validation.descriptionMaxLength");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      let imageUrl = groupImage;

      if (groupImage && groupImage.startsWith("file://")) {
        try {
          const uploadResponse = await groupService.uploadGroupImage(groupImage);
          if (uploadResponse.success && uploadResponse.imageUrl) {
            imageUrl = uploadResponse.imageUrl;
          }
        } catch (uploadError) {
          console.error("Group image upload error:", uploadError);
          Alert.alert(t("common.error"), t("groupSettings.alerts.uploadError"));
          setIsLoading(false);
          return;
        }
      }

      const groupData = {
        name: groupName.trim(),
        location: location.trim(),
        level: levelToServer(level, t), // Convert to server value (Vietnamese)
        description: description.trim() || "Nhóm mới được tạo, chờ cập nhật mô tả.",
        image: imageUrl,
      };

      const response = await groupService.updateGroup(group._id, groupData);

      if (response.success) {
        Alert.alert(t("common.success"), t("groupSettings.alerts.updateSuccess"), [
          { text: t("common.ok"), onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error("Update group error:", error);
      const errorMessage =
        error.response?.data?.message || t("groupSettings.alerts.updateError");
      Alert.alert(t("common.error"), errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteGroup = () => {
    Alert.alert(
      t("groupSettings.alerts.deleteTitle"),
      t("groupSettings.alerts.deleteMessage"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("groupSettings.alerts.deleteConfirm"),
          style: "destructive",
          onPress: async () => {
            try {
              const response = await groupService.deleteGroup(group._id);
              if (response.success) {
                Alert.alert(t("common.success"), t("groupSettings.alerts.deleteSuccess"), [
                  {
                    text: t("common.ok"),
                    onPress: () => navigation.navigate("GroupListScreen"),
                  },
                ]);
              }
            } catch (error) {
              console.error("Delete group error:", error);
              Alert.alert(
                t("common.error"),
                error.response?.data?.message || t("groupSettings.alerts.deleteError")
              );
            }
          },
        },
      ]
    );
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
          <Text style={styles.headerTitle}>{t("groupSettings.title")}</Text>
        </View>

        <View style={styles.placeholder} />
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ImageBackground
          source={theme.backgroundImage1}
          style={authStyles.background}
          resizeMode="cover"
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <TouchableOpacity
              style={styles.imageContainer}
              onPress={pickImage}
            >
              {groupImage ? (
                <Image source={{ uri: groupImage }} style={styles.groupImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="images" size={48} color="#5F8F3C" />
                  <Text style={styles.imagePlaceholderText}>
                    {t("groupSettings.placeholders.addImage")}
                  </Text>
                </View>
              )}
              <View style={styles.cameraIconContainer}>
                <Ionicons name="camera" size={20} color="#FFF" />
              </View>
            </TouchableOpacity>

            <View style={styles.inputGroup}>
              <View style={styles.labelWithIcon}>
                <Ionicons name="people-outline" size={16} color="#5F8F3C" />
                <Text style={[styles.labelText, { color: theme.textPrimary }]}>{t("groupSettings.labels.groupName")}</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder={t("groupSettings.placeholders.groupName")}
                placeholderTextColor="#999"
                value={groupName}
                onChangeText={setGroupName}
                maxLength={100}
              />
              {errors.name && (
                <Text style={[styles.errorText, { color: theme.textPrimary }]}>{errors.name}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelWithIcon}>
                <Ionicons name="location-outline" size={16} color="#5F8F3C" />
                <Text style={[styles.labelText, { color: theme.textPrimary }]}>{t("groupSettings.labels.location")}</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder={t("groupSettings.placeholders.location")}
                placeholderTextColor="#999"
                value={location}
                onChangeText={setLocation}
              />
              {errors.location && (
                <Text style={styles.errorText}>{errors.location}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelWithIcon}>
                <Ionicons name="trophy-outline" size={16} color="#5F8F3C" />
                <Text style={[styles.labelText, { color: theme.textPrimary }]}>{t("groupSettings.labels.level")}</Text>
              </View>
              <View style={styles.levelContainer}>
                {levels.map((lv) => (
                  <TouchableOpacity
                    key={lv}
                    style={[
                      styles.levelChip,
                      level === lv && styles.levelChipActive,
                    ]}
                    onPress={() => setLevel(lv)}
                  >
                    <Text
                      style={[
                        styles.levelChipText,
                        level === lv && styles.levelChipTextActive,
                      ]}
                    >
                      {lv}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelWithIcon}>
                <Ionicons name="document-text-outline" size={16} color="#5F8F3C" />
                <Text style={[styles.labelText, { color: theme.textPrimary }]}>{t("groupSettings.labels.description")}</Text>
              </View>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder={t("groupSettings.placeholders.description")}
                placeholderTextColor="#999"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                maxLength={500}
                textAlignVertical="top"
              />
              <Text style={styles.charCount}>
                {description.length}/500 {t("groupSettings.charCount")}
              </Text>
              {errors.description && (
                <Text style={styles.errorText}>{errors.description}</Text>
              )}
            </View>

            <AppButton
              title={isLoading ? t("groupSettings.buttons.saving") : t("groupSettings.buttons.save")}
              onPress={handleSubmit}
              disabled={isLoading}
              fullWidth
            />

            <View style={{ marginTop: AppSizes.md }}>
              <AppButton
                title={t("groupSettings.buttons.delete")}
                variant="danger"
                onPress={handleDeleteGroup}
                icon={<Ionicons name="trash-outline" size={20} color={AppColors.error} />}
                fullWidth
              />
            </View>
          </ScrollView>
        </ImageBackground>
      </KeyboardAvoidingView>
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
  imageContainer: {
    alignSelf: "center",
    marginBottom: 24,
    position: "relative",
  },
  groupImage: {
    width: 320,
    height: 180,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#5F8F3C",
  },
  imagePlaceholder: {
    width: 320,
    height: 180,
    borderRadius: 12,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#5F8F3C",
    borderStyle: "dashed",
  },
  imagePlaceholderText: {
    marginTop: 8,
    fontSize: 14,
    color: "#5F8F3C",
    fontWeight: "600",
  },
  cameraIconContainer: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "#5F8F3C",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  inputGroup: {
    marginBottom: 20,
  },
  labelWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  labelText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#5F8F3C",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333",
    backgroundColor: "#FFF",
  },
  textArea: {
    minHeight: 100,
    paddingTop: 12,
  },
  charCount: {
    fontSize: 12,
    color: "#999",
    textAlign: "right",
    marginTop: 4,
  },
  errorText: {
    fontSize: 12,
    color: "#D32F2F",
    marginTop: 4,
  },
  levelContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  levelChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#5F8F3C",
  },
  levelChipActive: {
    backgroundColor: "#5F8F3C",
    borderColor: "#5F8F3C",
  },
  levelChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#5F8F3C",
  },
  levelChipTextActive: {
    color: "#FFF",
  },
});