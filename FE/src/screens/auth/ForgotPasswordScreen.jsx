import { View, ImageBackground, Alert, StyleSheet } from "react-native";
import React, { useState } from "react";
import { Typography } from "../../components/ui/Typography";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useNavigation } from "@react-navigation/native";
import { styles as authStyles } from "../../styles/authStyles";
import { authService } from "../../services/authService";
import useForm from "../../hooks/useForm";

export default function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);

  const validateForgotPassword = (values) => {
    const newErrors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!values.email.trim()) {
      newErrors.email = "Email là bắt buộc";
    } else if (!emailRegex.test(values.email)) {
      newErrors.email = "Email không hợp lệ";
    }
    return newErrors;
  };

  // Use custom hook
  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm(
      {
        email: "",
      },
      validateForgotPassword
    );

  // Submit callback
  const onSubmit = async (formData) => {
    setIsLoading(true);

    try {
      const data = {
        email: formData.email.trim().toLowerCase(),
      };
      await authService.requestOTP(data);
      navigation.navigate("OTPVerificationScreen", {
        email: data.email,
      });
    } catch (error) {
      console.error("Forgot password error:", error);

      let errorMessage = "Gửi yêu cầu thất bại. Vui lòng thử lại.";

      if (error.response?.status === 404) {
        errorMessage = "Email không tồn tại trong hệ thống";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      setErrors({
        email: errorMessage,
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
          QUÊN MẬT KHẨU
        </Typography>

        <Typography variant="regularText" style={styles.descriptionText}>
          Để tiếp tục quá trình thiết lập lại mật khẩu, vui lòng nhập email của
          bạn
        </Typography>

        {/* Email */}
        <Input
          ref={inputRefs.email}
          placeholder="Nhập email ..."
          value={values.email}
          onChangeText={handleChange("email")}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errors.email && (
          <Typography variant="smallText" style={styles.errorText}>
            {errors.email}
          </Typography>
        )}

        {/* Submit Button */}
        <Button
          title={isLoading ? "Đang gửi..." : "Tiếp tục"}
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
    marginBottom: 45,
  },
  descriptionText: {
    textAlign: "center",
    marginBottom: 16,
  },
  errorText: {
    color: "red",
    marginBottom: 8,
  },
  footerText: {
    marginTop: 20,
    textAlign: "center",
  },
});
