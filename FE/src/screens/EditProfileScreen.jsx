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
import { AppColors } from "../constants/theme";
import userService from "../services/userService";

export default function EditProfileScreen() {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [badmintonLevel, setBadmintonLevel] = useState("");
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);

  const badmintonLevels = [
    "Mới bắt đầu",
    "Trung bình",
    "Khá",
    "Giỏi",
    "Chuyên nghiệp",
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
        setBadmintonLevel(userData.level || "");

        await AsyncStorage.setItem("user", JSON.stringify(userData));
      }
    } catch (error) {
      console.error("Failed to load user:", error);
      Alert.alert("Lỗi", "Không thể tải thông tin người dùng");
    }
  };

  const validateEditProfile = (values) => {
    const newErrors = {};

    if (!values.fullName.trim()) {
      newErrors.fullName = "Họ và tên là bắt buộc";
    } else if (values.fullName.trim().length < 3) {
      newErrors.fullName = "Họ và tên phải có ít nhất 3 ký tự";
    } else if (values.fullName.trim().length > 100) {
      newErrors.fullName = "Họ và tên không được quá 100 ký tự";
    }

    if (!values.username.trim()) {
      newErrors.username = "Tên người dùng là bắt buộc";
    } else if (values.username.trim().length < 3) {
      newErrors.username = "Tên người dùng phải có ít nhất 3 ký tự";
    } else if (values.username.trim().length > 50) {
      newErrors.username = "Tên người dùng không được quá 50 ký tự";
    }

    const cleanPhone = values.phone.replace(/[\s\-\(\)]/g, "");
    const phoneRegex = /^(\+84|0)[3|5|7|8|9][0-9]{8}$/;
    if (values.phone.trim() && !phoneRegex.test(cleanPhone)) {
      newErrors.phone = "Số điện thoại không hợp lệ";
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
      Alert.alert("Lỗi", "Bạn cần cấp quyền truy cập thư viện ảnh!");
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
        Alert.alert("Lỗi", "Vui lòng chọn trình độ cầu lông");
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
          Alert.alert("Lỗi", "Không thể tải ảnh lên. Vui lòng thử lại.");
          setIsLoading(false);
          return;
        }
      }

      const updateData = {
        fullName: formData.fullName.trim(),
        username: formData.username.trim(),
        phone: formData.phone.replace(/[\s\-\(\)]/g, ""),
        avatar: avatarUrl,
        level: badmintonLevel,
      };

      const response = await userService.updateProfile(updateData);

      if (response.success && response.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.user));

        Alert.alert("Thành công", "Cập nhật thông tin thành công!", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert("Lỗi", "Không thể cập nhật thông tin. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Update profile error:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Không thể cập nhật thông tin. Vui lòng thử lại.";
      Alert.alert("Lỗi", errorMessage);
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
          <Text style={styles.headerTitle}>Chỉnh sửa thông tin</Text>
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
            <Typography variant="smallText" style={authStyles.smallTextCenter}>
              Nhấn để thay đổi ảnh đại diện
            </Typography>

            <Input
              ref={inputRefs.fullName}
              label={
                <View style={styles.labelWithIcon}>
                  <Ionicons name="person-outline" size={16} color="#5F8F3C" />
                  <Text style={styles.labelText}>Họ và tên</Text>
                </View>
              }
              placeholder="Nhập họ và tên của bạn"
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
                  <Text style={styles.labelText}>Tên người dùng</Text>
                </View>
              }
              placeholder="Nhập tên người dùng của bạn"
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
                  <Text style={styles.labelText}>Số điện thoại</Text>
                </View>
              }
              placeholder="+84"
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
                    Email
                  </Text>
                </View>
              }
              placeholder="email@example.com"
              value={values.email}
              editable={false}
              style={styles.disabledInput}
              rightIcon={
                <Ionicons name="lock-closed-outline" size={18} color="#999" />
              }
            />

            <View style={styles.labelWithIcon}>
              <Ionicons name="trophy-outline" size={16} color="#5F8F3C" />
              <Text style={styles.labelText}>Trình độ cầu lông</Text>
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
                {badmintonLevel || "Chọn trình độ cầu lông"}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#5F8F3C" />
            </TouchableOpacity>

            <Button
              title={isLoading ? "Đang lưu..." : "Lưu thay đổi"}
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}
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
              <Text style={styles.dropdownHeaderTitle}>Chọn trình độ</Text>
              <TouchableOpacity onPress={() => setShowLevelDropdown(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            {badmintonLevels.map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.dropdownOption,
                  badmintonLevel === level && styles.dropdownOptionSelected,
                ]}
                onPress={() => {
                  handleBadmintonLevelSelect(level);
                  setShowLevelDropdown(false);
                }}
              >
                <Text
                  style={[
                    styles.dropdownOptionText,
                    badmintonLevel === level &&
                      styles.dropdownOptionTextSelected,
                  ]}
                >
                  {level}
                </Text>
                {badmintonLevel === level && (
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
