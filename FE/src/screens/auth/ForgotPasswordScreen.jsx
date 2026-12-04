import React, { useState } from "react";
import { View, ImageBackground, ScrollView, StyleSheet, Alert } from "react-native";
import { Typography } from "../../components/ui/Typography";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useNavigation } from "@react-navigation/native";
import { styles as authStyles } from "../../styles/authStyles";
import { authService } from "../../services/authService";
import useForm from "../../hooks/useForm";
import Logo from "../../images/Logo_dk_dn_qmk.svg";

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

  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm(
      {
        email: "",
      },
      validateForgotPassword
    );

  const onSubmit = async (formData) => {
    setIsLoading(true);
    try {
      const data = { email: formData.email.trim().toLowerCase() };
      await authService.requestOTP(data);
      navigation.navigate("OTPVerificationScreen", { email: data.email });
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
      setErrors({ email: errorMessage });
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

        {/* Title */}
        <Typography variant="heading1" style={authStyles.headingCenter}>
          QUÊN MẬT KHẨU
        </Typography>

        {/* Description */}
        <Typography variant="regularText" style={authStyles.smallTextCenter}>
          Để tiếp tục quá trình thiết lập lại mật khẩu, vui lòng nhập email của bạn
        </Typography>

        {/* Email Input */}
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

        {/* Login link */}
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
  errorText: {
    color: "red",
    marginBottom: 8,
  },
});
