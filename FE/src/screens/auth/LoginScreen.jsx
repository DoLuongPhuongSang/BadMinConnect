import {
  View,
  TouchableOpacity,
  ImageBackground,
  Alert,
  StyleSheet,
} from "react-native";
import React, { useState } from "react";
import { Typography } from "../../components/ui/Typography";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useNavigation } from "@react-navigation/native";
import { styles as authStyles } from "../../styles/authStyles";
import { authService } from "../../services/authService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import useForm from "../../hooks/useForm";
import { testConnection } from "../../services/testAPI";
import { useDispatch } from "react-redux";
import { changeToken } from "../../../store/reducers/authReducer";
import { useSocketContext } from "../../contexts/SocketContext";

export default function LoginScreen() {
  const navigation = useNavigation();
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const { connect } = useSocketContext();
  // Validation function
  const validateLogin = (values) => {
    const newErrors = {};

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!values.email.trim()) {
      newErrors.email = "Email là bắt buộc";
    } else if (!emailRegex.test(values.email)) {
      newErrors.email = "Email không hợp lệ";
    }

    // Password validation
    if (!values.password) {
      newErrors.password = "Mật khẩu là bắt buộc";
    } else if (values.password.length < 6) {
      newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
    }

    return newErrors;
  };

  // Use custom hook
  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm(
      {
        email: "",
        password: "",
      },
      validateLogin
    );

  const handleLogin = () => {
    dispatch(changeToken(true));
  };
  // Submit callback
  const onSubmit = async (formData) => {
    setIsLoading(true);

    try {
      const loginData = {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      };

      const response = await authService.login(loginData);

      if (response.token) {
        await AsyncStorage.setItem("token", response.token);
        if (rememberMe) {
          await AsyncStorage.setItem("rememberedEmail", formData.email);
        }
        await connect();
      }

      Alert.alert("Thành công", "Đăng nhập thành công!", [
        {
          text: "OK",
          onPress: () => {
            handleLogin();
          },
        },
      ]);
    } catch (error) {
      console.error("Login error:", error);

      // Hiển thị error từ backend
      let errorMessage = "Đăng nhập thất bại. Vui lòng thử lại.";

      if (error.response?.status === 401) {
        errorMessage = "Email hoặc mật khẩu không chính xác";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      // Set lỗi vào form hoặc hiển thị Alert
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
      style={authStyles.container}
      resizeMode="cover"
    >
      <Typography variant="heading1" style={styles.heading}>
        ĐĂNG NHẬP
      </Typography>
      <Button
        title="Test API Connection"
        onPress={async () => {
          const result = await testConnection();
          Alert.alert(
            result.success ? "Success" : "Failed",
            result.success ? "API connected!" : result.error
          );
        }}
      />
      {/* Email */}
      <Input
        ref={inputRefs.email}
        label="Địa chỉ email"
        placeholder="Nhập email..."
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

      {/* Password */}
      <Input
        ref={inputRefs.password}
        label="Mật khẩu"
        placeholder="Nhập mật khẩu"
        secureTextEntry
        value={values.password}
        onChangeText={handleChange("password")}
      />
      {errors.password && (
        <Typography variant="smallText" style={styles.errorText}>
          {errors.password}
        </Typography>
      )}

      {/* Remember Me & Forgot Password */}
      <View style={authStyles.actionsContainer}>
        <View style={authStyles.rememberMeContainer}>
          <TouchableOpacity
            style={[
              authStyles.rememberMeToggle,
              rememberMe ? styles.toggleActive : styles.toggleInactive,
            ]}
            onPress={() => setRememberMe(!rememberMe)}
          >
            <View
              style={[
                authStyles.rememberMeToggleInner,
                rememberMe ? styles.togglerActive : styles.togglerInactive,
              ]}
            />
          </TouchableOpacity>
          <Typography variant="regularText" style={authStyles.rememberMeText}>
            Ghi nhớ
          </Typography>
        </View>

        <Typography
          variant="link"
          onPress={() => navigation.navigate("ForgotPasswordScreen")}
        >
          Quên mật khẩu?
        </Typography>
      </View>

      {/* Login Button */}
      <Button
        title={isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
        onPress={handleSubmit(onSubmit)}
        disabled={isLoading}
      />

      <Typography variant="smallText" style={styles.footerText}>
        Bạn chưa có tài khoản?
        <Typography
          variant="link"
          onPress={() => navigation.navigate("RegisterScreen")}
          style={styles.linkText}
        >
          {" "}
          Đăng ký
        </Typography>
      </Typography>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  heading: {
    textAlign: "center",
    marginBottom: 45,
  },
  errorText: {
    color: "red",
    marginBottom: 8,
  },
  toggleActive: {
    backgroundColor: "#5F8F3C",
  },
  toggleInactive: {
    backgroundColor: "#D1D5DB",
  },
  togglerActive: {
    transform: [{ translateX: 24 }],
  },
  togglerInactive: {
    transform: [{ translateX: 0 }],
  },
  footerText: {
    textAlign: "center",
    marginTop: 20,
  },
  linkText: {
    fontSize: 14,
    color: "#FE814B",
  },
});
