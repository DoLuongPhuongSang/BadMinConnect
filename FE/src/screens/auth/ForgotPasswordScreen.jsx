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
import { useTranslation } from "react-i18next";

export default function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);

  const validateForgotPassword = (values) => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!values.email.trim()) {
      newErrors.email = t("auth.validation.emailRequired");
    } else if (!emailRegex.test(values.email)) {
      newErrors.email = t("auth.validation.emailInvalid");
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
      let errorMessage = t("auth.forgotPassword.requestFailed");
      if (error.response?.status === 404) {
        errorMessage = t("auth.forgotPassword.emailNotFound");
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
          {t("auth.forgotPassword.title")}
        </Typography>

        {/* Description */}
        <Typography variant="regularText" style={authStyles.smallTextCenter}>
          {t("auth.forgotPassword.description")}
        </Typography>

        {/* Email Input */}
        <Input
          ref={inputRefs.email}
          placeholder={t("auth.forgotPassword.emailPlaceholder")}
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
          title={isLoading ? t("auth.forgotPassword.continueButtonLoading") : t("auth.forgotPassword.continueButton")}
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
        />

        {/* Login link */}
        <Typography variant="smallText" style={authStyles.smallTextCenter}>
          {t("auth.forgotPassword.backToLogin")}
          <Typography
            variant="link"
            onPress={() => navigation.navigate("LoginScreen")}
            style={authStyles.registerLink}
          >
            {" "}{t("auth.forgotPassword.login")}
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
