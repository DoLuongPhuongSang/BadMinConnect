import React, { useState } from "react";
import { View, ImageBackground, ScrollView, StyleSheet, Alert } from "react-native";
import { Typography } from "../../components/ui/Typography";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useNavigation, useRoute } from "@react-navigation/native";
import { styles as authStyles } from "../../styles/authStyles";
import { authService } from "../../services/authService";
import useForm from "../../hooks/useForm";
import Logo from "../../images/Logo_dk_dn_qmk.svg";

export default function ResetPasswordScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { email, resetToken } = route.params;

  const [isLoading, setIsLoading] = useState(false);

  const validateResetPassword = (values) => {
    const newErrors = {};

    if (!values.newPassword) {
      newErrors.newPassword = "Mật khẩu mới là bắt buộc";
    } else if (values.newPassword.length < 6) {
      newErrors.newPassword = "Mật khẩu phải có ít nhất 6 ký tự";
    } else if (values.newPassword.length > 100) {
      newErrors.newPassword = "Mật khẩu không được quá 100 ký tự";
    } else {
      const hasUpperCase = /[A-Z]/.test(values.newPassword);
      const hasLowerCase = /[a-z]/.test(values.newPassword);
      const hasNumber = /[0-9]/.test(values.newPassword);

      if (!hasUpperCase || !hasLowerCase || !hasNumber) {
        newErrors.newPassword = "Mật khẩu phải có chữ hoa, chữ thường và số";
      }
    }

    if (!values.confirmPassword) {
      newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu";
    } else if (values.newPassword !== values.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    return newErrors;
  };

  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm({ newPassword: "", confirmPassword: "" }, validateResetPassword);

  const onSubmit = async (formData) => {
    setIsLoading(true);
    try {
      await authService.resetPassword({
        email,
        resetToken,
        newPassword: formData.newPassword,
      });

      Alert.alert(
        "Thành công",
        "Mật khẩu đã được đặt lại thành công! Vui lòng đăng nhập lại.",
        [{ text: "OK", onPress: () => navigation.navigate("LoginScreen") }]
      );
    } catch (error) {
      console.error("Reset password error:", error);
      let errorMessage = "Đặt lại mật khẩu thất bại. Vui lòng thử lại.";
      if (error.response?.status === 400) {
        errorMessage = "Token không hợp lệ hoặc đã hết hạn";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      setErrors({ newPassword: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require("../../images/background1.png")}
      style={authStyles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={authStyles.scrollContent}>
        {/* Logo */}
        <View style={authStyles.logoContainer}>
          <Logo width={120} height={120} />
        </View>

        {/* Heading */}
        <Typography variant="heading1" style={authStyles.headingCenter}>
          ĐẶT LẠI MẬT KHẨU
        </Typography>

        <Typography variant="regularText" style={authStyles.smallTextCenter}>
          Vui lòng nhập mật khẩu mới cho tài khoản của bạn
        </Typography>

        <Typography variant="smallText" style={styles.emailText}>
          Email: {email}
        </Typography>

        {/* New Password */}
        <Input
          ref={inputRefs.newPassword}
          label="Mật khẩu mới"
          placeholder="Nhập mật khẩu mới"
          secureTextEntry
          value={values.newPassword}
          onChangeText={handleChange("newPassword")}
          autoFocus
        />
        {errors.newPassword && (
          <Typography variant="smallText" style={styles.errorText}>
            {errors.newPassword}
          </Typography>
        )}

        {/* Confirm Password */}
        <Input
          ref={inputRefs.confirmPassword}
          label="Xác nhận mật khẩu"
          placeholder="Nhập lại mật khẩu mới"
          secureTextEntry
          value={values.confirmPassword}
          onChangeText={handleChange("confirmPassword")}
        />
        {errors.confirmPassword && (
          <Typography variant="smallText" style={styles.errorText}>
            {errors.confirmPassword}
          </Typography>
        )}

        {/* Password Requirements */}
        <View style={styles.requirementsContainer}>
          <Typography variant="smallText" style={styles.requirementTitle}>
            Mật khẩu phải có:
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

        {/* Submit Button */}
        <Button
          title={isLoading ? "Đang xử lý..." : "Đặt lại mật khẩu"}
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
        />

        {/* Back to Login */}
        <Typography variant="smallText" style={authStyles.smallTextCenter}>
          Quay trở lại?
          <Typography
            variant="link"
            onPress={() => navigation.navigate("LoginScreen")}
            style={authStyles.registerLink}
          >
            {" "}Đăng nhập
          </Typography>
        </Typography>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  emailText: {
    textAlign: "center",
    marginBottom: 24,
    fontWeight: "600",
    color: "#5F8F3C",
  },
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
});
