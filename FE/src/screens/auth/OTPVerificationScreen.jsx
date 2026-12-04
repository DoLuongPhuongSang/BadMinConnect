import React, { useState, useEffect } from "react";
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

export default function OTPVerificationScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { email } = route.params;

  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(300);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const validateOTP = (values) => {
    const newErrors = {};
    if (!values.otp.trim()) {
      newErrors.otp = t("auth.validation.otpRequired");
    } else if (!/^\d{6}$/.test(values.otp)) {
      newErrors.otp = t("auth.validation.otpInvalid");
    }
    return newErrors;
  };

  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm({ otp: "" }, validateOTP);

  const onSubmit = async (formData) => {
    setIsLoading(true);
    try {
      const response = await authService.verifyOTP({ email, otp: formData.otp });
      Alert.alert(t("common.success"), t("auth.otpVerification.verifySuccess"), [
        {
          text: t("common.ok"),
          onPress: () =>
            navigation.navigate("ResetPasswordScreen", {
              email,
              resetToken: response.resetToken,
            }),
        },
      ]);
    } catch (error) {
      console.error("Verify OTP error:", error);
      let errorMessage = t("auth.otpVerification.verifyFailed");
      if (error.response?.status === 400) {
        errorMessage = t("auth.otpVerification.invalidOTP");
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      setErrors({ otp: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      await authService.requestOTP({ email });
      Alert.alert(t("common.success"), t("auth.otpVerification.resendSuccess"));
      setCountdown(300);
      setCanResend(false);
    } catch (error) {
      console.error("Resend OTP error:", error);
      Alert.alert(t("common.error"), t("auth.otpVerification.resendFailed"));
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
          {t("auth.otpVerification.title")}
        </Typography>

        {/* Description */}
        <Typography variant="regularText" style={authStyles.smallTextCenter}>
          {t("auth.otpVerification.description")}
        </Typography>
        <Typography variant="mediumText" style={styles.emailText}>
          {email}
        </Typography>

        {/* OTP Input */}
        <Input
          ref={inputRefs.otp}
          placeholder={t("auth.otpVerification.otpPlaceholder")}
          value={values.otp}
          onChangeText={handleChange("otp")}
          keyboardType="number-pad"
          maxLength={6}
          autoFocus
        />
        {errors.otp && (
          <Typography variant="smallText" style={styles.errorText}>
            {errors.otp}
          </Typography>
        )}

        {/* Countdown Timer */}
        {!canResend && (
          <Typography variant="smallText" style={styles.timerText}>
            {t("auth.otpVerification.timerText")} {formatTime(countdown)}
          </Typography>
        )}

        {/* Verify Button */}
        <Button
          title={isLoading ? t("auth.otpVerification.verifyButtonLoading") : t("auth.otpVerification.verifyButton")}
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
        />

        {/* Resend OTP */}
        {canResend ? (
          <Typography variant="smallText" style={styles.resendContainer}>
            {t("auth.otpVerification.didNotReceive")}{" "}
            <Typography variant="link" onPress={handleResendOTP}>
              {t("auth.otpVerification.resend")}
            </Typography>
          </Typography>
        ) : (
          <Typography variant="smallText" style={styles.resendDisabled}>
            {t("auth.otpVerification.waitToResend", { time: formatTime(countdown) })}
          </Typography>
        )}

        {/* Back to Login */}
        <Typography variant="smallText" style={authStyles.smallTextCenter}>
          {t("auth.otpVerification.backToLogin")}
          <Typography
            variant="link"
            onPress={() => navigation.navigate("LoginScreen")}
            style={authStyles.registerLink}
          >
            {" "}{t("auth.otpVerification.login")}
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
    fontWeight: "bold",
    color: "#5F8F3C",
  },
  errorText: {
    color: "red",
    marginBottom: 8,
  },
  timerText: {
    textAlign: "center",
    marginBottom: 16,
    color: "#FF6B6B",
    fontWeight: "600",
  },
  resendContainer: {
    textAlign: "center",
    marginTop: 16,
  },
  resendDisabled: {
    textAlign: "center",
    marginTop: 16,
    color: "#999",
  },
});
