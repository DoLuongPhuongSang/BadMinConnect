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
import { Button } from "../components/ui/Button";
import { useNavigation, useRoute } from "@react-navigation/native";
import { styles as authStyles } from "../styles/authStyles";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppColors } from "../constants/theme";
import groupService from "../services/groupService";

export default function GroupSettingsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { group } = route.params || {};

  const [isLoading, setIsLoading] = useState(false);
  const [groupImage, setGroupImage] = useState(group?.image || null);
  const [groupName, setGroupName] = useState(group?.name || "");
  const [description, setDescription] = useState(group?.description || "");
  const [location, setLocation] = useState(group?.location || "");
  const [level, setLevel] = useState(group?.level || "Mới bắt đầu");
  const [errors, setErrors] = useState({});

  const levels = [
    "Mới bắt đầu",
    "Trung bình",
    "Khá",
    "Giỏi",
    "Chuyên nghiệp",
  ];

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert("Lỗi", "Bạn cần cấp quyền truy cập thư viện ảnh!");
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
      newErrors.name = "Vui lòng nhập tên nhóm";
    } else if (groupName.trim().length < 3) {
      newErrors.name = "Tên nhóm phải có ít nhất 3 ký tự";
    } else if (groupName.trim().length > 100) {
      newErrors.name = "Tên nhóm không được quá 100 ký tự";
    }

    if (!location.trim()) {
      newErrors.location = "Vui lòng nhập địa điểm";
    }

    if (description.trim().length > 500) {
      newErrors.description = "Mô tả không được quá 500 ký tự";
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
          Alert.alert("Lỗi", "Không thể tải ảnh lên. Vui lòng thử lại.");
          setIsLoading(false);
          return;
        }
      }

      const groupData = {
        name: groupName.trim(),
        location: location.trim(),
        level,
        description: description.trim() || "Nhóm mới được tạo, chờ cập nhật mô tả.",
        image: imageUrl,
      };

      const response = await groupService.updateGroup(group._id, groupData);

      if (response.success) {
        Alert.alert("Thành công", "Cập nhật thông tin nhóm thành công!", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error("Update group error:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Không thể cập nhật nhóm. Vui lòng thử lại.";
      Alert.alert("Lỗi", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteGroup = () => {
    Alert.alert(
      "Xóa nhóm",
      "Bạn có chắc chắn muốn xóa nhóm này? Hành động này không thể hoàn tác!",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await groupService.deleteGroup(group._id);
              if (response.success) {
                Alert.alert("Thành công", "Đã xóa nhóm", [
                  {
                    text: "OK",
                    onPress: () => navigation.navigate("GroupListScreen"),
                  },
                ]);
              }
            } catch (error) {
              console.error("Delete group error:", error);
              Alert.alert(
                "Lỗi",
                error.response?.data?.message || "Không thể xóa nhóm"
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
          <Text style={styles.headerTitle}>Cài đặt nhóm</Text>
        </View>

        <View style={styles.placeholder} />
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ImageBackground
          source={require("../images/background1.png")}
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
                    Thêm ảnh nhóm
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
                <Text style={styles.labelText}>Tên nhóm</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Nhập tên nhóm"
                placeholderTextColor="#999"
                value={groupName}
                onChangeText={setGroupName}
                maxLength={100}
              />
              {errors.name && (
                <Text style={styles.errorText}>{errors.name}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelWithIcon}>
                <Ionicons name="location-outline" size={16} color="#5F8F3C" />
                <Text style={styles.labelText}>Địa điểm</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Nhập địa điểm"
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
                <Text style={styles.labelText}>Trình độ</Text>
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
                <Text style={styles.labelText}>Mô tả</Text>
              </View>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Nhập mô tả về nhóm"
                placeholderTextColor="#999"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                maxLength={500}
                textAlignVertical="top"
              />
              <Text style={styles.charCount}>
                {description.length}/500 ký tự
              </Text>
              {errors.description && (
                <Text style={styles.errorText}>{errors.description}</Text>
              )}
            </View>

            <Button
              title={isLoading ? "Đang lưu..." : "Lưu thay đổi"}
              onPress={handleSubmit}
              disabled={isLoading}
            />

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDeleteGroup}
            >
              <Ionicons name="trash-outline" size={20} color="#FFF" />
              <Text style={styles.deleteButtonText}>Xóa nhóm</Text>
            </TouchableOpacity>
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
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F44336",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 12,
    gap: 8,
  },
  deleteButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
