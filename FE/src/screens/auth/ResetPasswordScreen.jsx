import { View, ImageBackground, Alert, StyleSheet } from "react-native";
import React, { useState } from "react";
import { Typography } from "../../components/ui/Typography";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useNavigation, useRoute } from "@react-navigation/native";
import { styles as authStyles } from "../../styles/authStyles";
import { authService } from "../../services/authService";
import useForm from "../../hooks/useForm";

export default function ResetPasswordScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { email, resetToken } = route.params;

  const [isLoading, setIsLoading] = useState(false);

  // Validation
  const validateResetPassword = (values) => {
    const newErrors = {};

    // New password validation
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

    // Confirm password validation
    if (!values.confirmPassword) {
      newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu";
    } else if (values.newPassword !== values.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    return newErrors;
  };

  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm(
      {
        newPassword: "",
        confirmPassword: "",
      },
      validateResetPassword
    );

  // Submit callback
  const onSubmit = async (formData) => {
    setIsLoading(true);

    try {
      await authService.resetPassword({
        email: email,
        resetToken: resetToken,
        newPassword: formData.newPassword,
      });

      Alert.alert(
        "Thành công",
        "Mật khẩu đã được đặt lại thành công! Vui lòng đăng nhập lại.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("LoginScreen"),
          },
        ]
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

      setErrors({
        newPassword: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/background1.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={authStyles.container}>
        <Typography variant="heading1" style={styles.heading}>
          ĐẶT LẠI MẬT KHẨU
        </Typography>

        <Typography variant="regularText" style={styles.descriptionText}>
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

        <Typography variant="smallText" style={styles.footerText}>
          Quay trở lại?
          <Typography
            variant="link"
            onPress={() => navigation.navigate("LoginScreen")}
          >
            {" "}
            Đăng nhập
          </Typography>
        </Typography>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  heading: {
    textAlign: "center",
    marginBottom: 20,
  },
  descriptionText: {
    textAlign: "center",
    marginBottom: 8,
  },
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
  footerText: {
    marginTop: 20,
    textAlign: "center",
  },
});
