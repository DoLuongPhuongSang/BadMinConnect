import { View, ImageBackground, Alert, StyleSheet } from "react-native";
import React, { useState, useEffect } from "react";
import { Typography } from "../../components/ui/Typography";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useNavigation, useRoute } from "@react-navigation/native";
import { styles as authStyles } from "../../styles/authStyles";
import { authService } from "../../services/authService";
import useForm from "../../hooks/useForm";

export default function OTPVerificationScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { email } = route.params;

  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(300); //300 giây
  const [canResend, setCanResend] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  // Format thời gian còn lại
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Validation
  const validateOTP = (values) => {
    const newErrors = {};

    if (!values.otp.trim()) {
      newErrors.otp = "Vui lòng nhập mã OTP";
    } else if (!/^\d{6}$/.test(values.otp)) {
      newErrors.otp = "Mã OTP phải là 6 chữ số";
    }

    return newErrors;
  };

  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm(
      {
        otp: "",
      },
      validateOTP
    );

  // Verify OTP
  const onSubmit = async (formData) => {
    setIsLoading(true);

    try {
      const response = await authService.verifyOTP({
        email: email,
        otp: formData.otp,
      });
      Alert.alert("Thành công", "Xác thực OTP thành công!", [
        {
          text: "OK",
          onPress: () =>
            navigation.navigate("ResetPasswordScreen", {
              email: email,
              resetToken: response.resetToken,
            }),
        },
      ]);
    } catch (error) {
      console.error("Verify OTP error:", error);

      let errorMessage = "Xác thực OTP thất bại. Vui lòng thử lại.";

      if (error.response?.status === 400) {
        errorMessage = "Mã OTP không đúng hoặc đã hết hạn";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      setErrors({
        otp: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Gửi lại OTP
  const handleResendOTP = async () => {
    try {
      await authService.requestOTP({ email: email });
      Alert.alert("Thành công", "Mã OTP mới đã được gửi đến email của bạn");
      setCountdown(300);
      setCanResend(false);
    } catch (error) {
      console.error("Resend OTP error:", error);
      Alert.alert("Lỗi", "Không thể gửi lại OTP. Vui lòng thử lại sau.");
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
          XÁC THỰC OTP
        </Typography>

        <Typography variant="regularText" style={styles.descriptionText}>
          Chúng tôi đã gửi mã OTP gồm 6 chữ số đến email:
        </Typography>

        <Typography variant="mediumText" style={styles.emailText}>
          {email}
        </Typography>

        {/* OTP Input */}
        <Input
          ref={inputRefs.otp}
          placeholder="Nhập mã OTP (6 chữ số)"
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
            Mã OTP sẽ hết hạn sau: {formatTime(countdown)}
          </Typography>
        )}

        {/* Verify Button */}
        <Button
          title={isLoading ? "Đang xác thực..." : "Xác thực"}
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
        />

        {/* Resend OTP */}
        {canResend ? (
          <Typography variant="smallText" style={styles.resendContainer}>
            Không nhận được mã?{" "}
            <Typography variant="link" onPress={handleResendOTP}>
              Gửi lại
            </Typography>
          </Typography>
        ) : (
          <Typography variant="smallText" style={styles.resendDisabled}>
            Không nhận được mã? Vui lòng chờ {formatTime(countdown)} để gửi lại
          </Typography>
        )}

        {/* Back to Login */}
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
  footerText: {
    marginTop: 24,
    textAlign: "center",
  },
});
