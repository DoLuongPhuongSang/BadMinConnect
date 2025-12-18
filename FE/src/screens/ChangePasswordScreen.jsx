import React, { useState } from "react";
import {
  View,
  ImageBackground,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text
} from "react-native";
import { Typography } from "../components/ui/Typography";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { useNavigation } from "@react-navigation/native";
import { styles as authStyles } from "../styles/authStyles";
import useForm from "../hooks/useForm";
import Logo from "../images/Logo_dk_dn_qmk.svg";
import { useSelector } from "react-redux";
import { getTheme } from "../constants/theme";

export default function ChangePasswordScreen() {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateChangePassword = (values) => {
    const newErrors = {};

    if (!values.currentPassword) {
      newErrors.currentPassword = "Mật khẩu hiện tại là bắt buộc";
    }

    if (!values.newPassword) {
      newErrors.newPassword = "Mật khẩu mới là bắt buộc";
    } else if (values.newPassword.length < 6) {
      newErrors.newPassword = "Mật khẩu mới phải có ít nhất 6 ký tự";
    } else if (values.newPassword.length > 100) {
      newErrors.newPassword = "Mật khẩu mới không được quá 100 ký tự";
    } else {
      const hasUpperCase = /[A-Z]/.test(values.newPassword);
      const hasLowerCase = /[a-z]/.test(values.newPassword);
      const hasNumber = /[0-9]/.test(values.newPassword);
      if (!hasUpperCase || !hasLowerCase || !hasNumber) {
        newErrors.newPassword = "Mật khẩu phải có chữ hoa, chữ thường và số";
      }
    }

    if (!values.confirmPassword) {
      newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu mới";
    } else if (values.newPassword !== values.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    return newErrors;
  };

  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm(
      {
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      },
      validateChangePassword
    );

  const onSubmit = async (formData) => {
    setIsLoading(true);
    try {
      Alert.alert("Thành công", "Đổi mật khẩu thành công!", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error("Change password error:", error);
      Alert.alert("Lỗi", "Không thể đổi mật khẩu. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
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
          contentContainerStyle={authStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={authStyles.logoContainer}>
            <Logo width={120} height={120} />
          </View>

          <Typography variant="heading1"             
            style={[
              authStyles.headingCenter,
              { color: theme.textheading},
            ]}>
            ĐỔI MẬT KHẨU
          </Typography>

          <Typography variant="regularText" 
            style={[
              authStyles.smallTextCenter,
              { color: theme.textPrimary},
            ]}
          >
            Vui lòng nhập mật khẩu hiện tại và mật khẩu mới của bạn
          </Typography>

          <View style={authStyles.passwordContainer}>
            <Input
              ref={inputRefs.currentPassword}
              label={
                <View>
                  <Text style={[styles.labelText, { color: theme.textPrimary }]}>
                    Mật khẩu hiện tại
                  </Text>
                </View>
              }  
              placeholder="Nhập mật khẩu hiện tại"
              secureTextEntry={!showCurrentPassword}
              value={values.currentPassword}
              onChangeText={handleChange("currentPassword")}
            />
            <TouchableOpacity
              style={authStyles.eyeIcon}
              onPress={() => setShowCurrentPassword(!showCurrentPassword)}
            >
              <Image
                source={
                  showCurrentPassword
                    ? require("../images/eye.png")
                    : require("../images/eye-off.png")
                }
                style={authStyles.eyeIconImage}
              />
            </TouchableOpacity>
          </View>
          {errors.currentPassword && (
            <Typography variant="smallText" style={styles.errorText}>
              {errors.currentPassword}
            </Typography>
          )}

          <View style={authStyles.passwordContainer}>
            <Input
              label={
                <View>
                  <Text style={[styles.labelText, { color: theme.textPrimary }]}>
                    Mật khẩu mới
                  </Text>
                </View>
              }  
              placeholder="Nhập mật khẩu mới"
              secureTextEntry={!showNewPassword}
              value={values.newPassword}
              onChangeText={handleChange("newPassword")}
            />
            <TouchableOpacity
              style={authStyles.eyeIcon}
              onPress={() => setShowNewPassword(!showNewPassword)}
            >
              <Image
                source={
                  showNewPassword
                    ? require("../images/eye.png")
                    : require("../images/eye-off.png")
                }
                style={authStyles.eyeIconImage}
              />
            </TouchableOpacity>
          </View>
          {errors.newPassword && (
            <Typography variant="smallText" style={styles.errorText}>
              {errors.newPassword}
            </Typography>
          )}

          <View style={authStyles.passwordContainer}>
            <Input
              label={
                <View>
                  <Text style={[styles.labelText, { color: theme.textPrimary }]}>
                    Xác nhận mật khẩu mới
                  </Text>
                </View>
              }  
              placeholder="Nhập lại mật khẩu mới"
              secureTextEntry={!showConfirmPassword}
              value={values.confirmPassword}
              onChangeText={handleChange("confirmPassword")}
            />
            <TouchableOpacity
              style={authStyles.eyeIcon}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Image
                source={
                  showConfirmPassword
                    ? require("../images/eye.png")
                    : require("../images/eye-off.png")
                }
                style={authStyles.eyeIconImage}
              />
            </TouchableOpacity>
          </View>
          {errors.confirmPassword && (
            <Typography variant="smallText" style={styles.errorText}>
              {errors.confirmPassword}
            </Typography>
          )}

          <View style={styles.requirementsContainer}>
            <Typography variant="smallText" style={styles.requirementTitle}>
              Mật khẩu mới phải có:
            </Typography>
            <Typography variant="smallText" style={styles.requirementText}>
              • Ít nhất 6 ký tự
            </Typography>
            <Typography variant="smallText" style={styles.requirementText}>
              • Chứa chữ hoa (A-Z)
            </Typography>
            <Typography variant="smallText" style={styles.requirementText}>
              • Chứa chữ thường (a-z)
            </Typography>
            <Typography variant="smallText" style={styles.requirementText}>
              • Chứa số (0-9)
            </Typography>
          </View>

          <Button
            title={isLoading ? "Đang lưu..." : "Đổi mật khẩu"}
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}
            style={{
              backgroundColor: theme.primary,
            }}
          />

          <Typography variant="smallText" style={authStyles.smallTextCenter}>
            <Typography
              variant="link"
              onPress={() => navigation.goBack()}
              style={authStyles.registerLink}
            >
              Quay lại
            </Typography>
          </Typography>
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: "red",
    marginBottom: 8,
  },
  requirementsContainer: {
    backgroundColor: "#F5F5F5",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  requirementTitle: {
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  requirementText: {
    color: "#666",
    marginBottom: 4,
  },
  labelText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
});
