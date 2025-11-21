import React, { useEffect, useState } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Image,
  Alert,
} from "react-native";
import { Typography } from "../../components/ui/Typography";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useNavigation } from "@react-navigation/native";
import {
  styles,
  rememberMeToggleBg,
  rememberMeInnerTransform,
} from "../../styles/authStyles";
import Logo from "../../images/Logo_dk_dn_qmk.svg";
import { SafeAreaView } from "react-native-safe-area-context";
import useForm from "../../hooks/useForm";
import { authService } from "../../services/authService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import { changeToken } from "../../../store/reducers/authReducer";
import { useSocketContext } from "../../contexts/SocketContext";
import { testConnection } from "../../services/testAPI"; 
import useGoogleAuth from "../../hooks/useGoogleAuth";

export default function LoginScreen() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { connect } = useSocketContext();

  //GoogleAuth
  const {
    signInWithGoogle,
    loading: googleLoading,
    error: googleError,
    isReady: googleReady,
  } = useGoogleAuth();
  // Validation function
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form với custom hook
  const validateLogin = (values) => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!values.email.trim()) {
      newErrors.email = "Email là bắt buộc";
    } else if (!emailRegex.test(values.email)) {
      newErrors.email = "Email không hợp lệ";
    }

    if (!values.password) {
      newErrors.password = "Mật khẩu là bắt buộc";
    } else if (values.password.length < 6) {
      newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
    }

    return newErrors;
  };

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
        { text: "OK", onPress: handleLogin },
      ]);
    } catch (error) {
      console.error("Login error:", error);
      let errorMessage = "Đăng nhập thất bại. Vui lòng thử lại.";
      if (error.response?.status === 401) {
        errorMessage = "Email hoặc mật khẩu không chính xác";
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

  useEffect(() => {
    if (googleError) {
      Alert.alert("Lỗi", googleError);
    }
  }, [googleError]);

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithGoogle();
      if (result?.token) {
        await connect();
        Alert.alert("Thành công", "Đăng nhập thành công!", [
          {
            text: "OK",
            onPress: () => handleLogin(),
          },
        ]);
      }
    } catch (error) {
      console.error("Google sign in error:", error);
    }
  };

  // Logic test API
  const handleTestAPI = async () => {
    try {
      const result = await testConnection();
      Alert.alert(
        result.success ? "Success" : "Failed",
        result.success ? "API connected!" : result.error
      );
    } catch (err) {
      Alert.alert("Error", "Không thể kết nối API");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ImageBackground
        source={require("../../images/background1.png")}
        style={styles.background}
        resizeMode="cover"
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Logo width={120} height={120} />
          </View>

          <Typography variant="heading1" style={styles.headingCenter}>
            ĐĂNG NHẬP
          </Typography>

          {/* Nút test API */}
          <Button title="Test API Connection" onPress={handleTestAPI} />

          {/* Email input */}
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

          {/* Password input */}
          <View style={styles.passwordContainer}>
            <Input
              ref={inputRefs.password}
              label="Mật khẩu"
              placeholder="Nhập mật khẩu"
              secureTextEntry={!showPassword}
              value={values.password}
              onChangeText={handleChange("password")}
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Image
                source={
                  showPassword
                    ? require("../../images/eye.png")
                    : require("../../images/eye-off.png")
                }
                style={styles.eyeIconImage}
              />
            </TouchableOpacity>
          </View>
          {errors.password && (
            <Typography variant="smallText" style={styles.errorText}>
              {errors.password}
            </Typography>
          )}

          {/* Remember me + Forgot password */}
          <View style={styles.actionsContainer}>
            <View style={styles.rememberMeContainer}>
              <TouchableOpacity
                style={[
                  styles.rememberMeToggle,
                  rememberMeToggleBg(rememberMe),
                ]}
                onPress={() => setRememberMe(!rememberMe)}
              >
                <View
                  style={[
                    styles.rememberMeToggleInner,
                    rememberMeInnerTransform(rememberMe),
                  ]}
                />
              </TouchableOpacity>
              <Typography variant="regularText" style={styles.rememberMeText}>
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

          {/* Login button */}
          <Button
            title={isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}
          />

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Typography variant="regularText" style={styles.orText}>
              Hoặc đăng nhập bằng
            </Typography>
            <View style={styles.dividerLine} />
          </View>

          {/* Google login */}
          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogleSignIn}
            disabled={!googleReady || googleLoading}
          >
            <Image
              source={require("../../images/Google.png")}
              style={styles.googleIcon}
            />
            <Typography variant="labelgg" style={styles.googleText}>
              Google
            </Typography>
          </TouchableOpacity>

          {/* Link đăng ký */}
          <Typography variant="smallText" style={styles.smallTextCenter}>
            Bạn chưa có tài khoản?
            <Typography
              variant="link"
              onPress={() => navigation.navigate("RegisterScreen")}
              style={styles.registerLink}
            >
              {" "}
              Đăng ký
            </Typography>
          </Typography>
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}
