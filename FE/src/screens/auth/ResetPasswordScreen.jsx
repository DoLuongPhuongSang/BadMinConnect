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
import { useTranslation } from "react-i18next";

export default function ResetPasswordScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { email, resetToken } = route.params;

  const [isLoading, setIsLoading] = useState(false);

  const validateResetPassword = (values) => {
    const newErrors = {};

    if (!values.newPassword) {
      newErrors.newPassword = t("auth.validation.newPasswordRequired");
    } else if (values.newPassword.length < 6) {
      newErrors.newPassword = t("auth.validation.passwordMinLength");
    } else if (values.newPassword.length > 100) {
      newErrors.newPassword = t("auth.validation.passwordMaxLength");
    } else {
      const hasUpperCase = /[A-Z]/.test(values.newPassword);
      const hasLowerCase = /[a-z]/.test(values.newPassword);
      const hasNumber = /[0-9]/.test(values.newPassword);

      if (!hasUpperCase || !hasLowerCase || !hasNumber) {
        newErrors.newPassword = t("auth.validation.passwordComplexity");
      }
    }

    if (!values.confirmPassword) {
      newErrors.confirmPassword = t("auth.validation.confirmPasswordRequired");
    } else if (values.newPassword !== values.confirmPassword) {
      newErrors.confirmPassword = t("auth.validation.confirmPasswordMismatch");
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
        t("common.success"),
        t("auth.resetPassword.resetSuccess"),
        [{ text: t("common.ok"), onPress: () => navigation.navigate("LoginScreen") }]
      );
    } catch (error) {
      console.error("Reset password error:", error);
      let errorMessage = t("auth.resetPassword.resetFailed");
      if (error.response?.status === 400) {
        errorMessage = t("auth.resetPassword.invalidToken");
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
          {t("auth.resetPassword.title")}
        </Typography>

        <Typography variant="regularText" style={authStyles.smallTextCenter}>
          {t("auth.resetPassword.description")}
        </Typography>

        <Typography variant="smallText" style={styles.emailText}>
          {t("auth.resetPassword.emailLabel")} {email}
        </Typography>

        {/* New Password */}
        <Input
          ref={inputRefs.newPassword}
          label={t("auth.resetPassword.newPasswordLabel")}
          placeholder={t("auth.resetPassword.newPasswordPlaceholder")}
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
          label={t("auth.resetPassword.confirmPasswordLabel")}
          placeholder={t("auth.resetPassword.confirmPasswordPlaceholder")}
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
            {t("auth.resetPassword.requirementsTitle")}
          </Typography>
          <Typography variant="smallText" style={styles.requirementText}>
            • {t("auth.resetPassword.requirement1")}
          </Typography>
          <Typography variant="smallText" style={styles.requirementText}>
            • {t("auth.resetPassword.requirement2")}
          </Typography>
          <Typography variant="smallText" style={styles.requirementText}>
            • {t("auth.resetPassword.requirement3")}
          </Typography>
          <Typography variant="smallText" style={styles.requirementText}>
            • {t("auth.resetPassword.requirement4")}
          </Typography>
        </View>

        {/* Submit Button */}
        <Button
          title={isLoading ? t("auth.resetPassword.resetButtonLoading") : t("auth.resetPassword.resetButton")}
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
        />

        {/* Back to Login */}
        <Typography variant="smallText" style={authStyles.smallTextCenter}>
          {t("auth.resetPassword.backToLogin")}
          <Typography
            variant="link"
            onPress={() => navigation.navigate("LoginScreen")}
            style={authStyles.registerLink}
          >
            {" "}{t("auth.resetPassword.login")}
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
