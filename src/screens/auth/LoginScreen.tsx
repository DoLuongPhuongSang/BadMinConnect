import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Image,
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

export default function LoginScreen() {
  const navigation = useNavigation();
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // kiểm tra email hợp lệ
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  const validateEmail = (text: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(text)) setEmailError("Email không hợp lệ");
    else setEmailError("");
  };

  const handleGoogleSignIn = async () => {
    // sau này thêm OAuth thật
    navigation.navigate("HomeScreen");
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

          {/* Email input */}
          <Input
            label="Địa chỉ email"
            placeholder="Nhập email..."
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              validateEmail(text);
            }}
          />
          {emailError ? (
            <Typography variant="smallText" style={styles.errorText}>
              {emailError}
            </Typography>
          ) : null}

          <View style={styles.passwordContainer}>
            <Input
              label="Mật khẩu"
              placeholder="Nhập mật khẩu"
              secureTextEntry={!showPassword}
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

          {/* Remember me + Quên mật khẩu */}
          <View style={styles.actionsContainer}>
            <View style={styles.rememberMeContainer}>
              <TouchableOpacity
                style={[styles.rememberMeToggle, rememberMeToggleBg(rememberMe)]}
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

          {/* Nút đăng nhập */}
          <Button
            title="Đăng nhập"
            onPress={() => {
              if (!emailError && email.trim() !== "")
                navigation.navigate("HomeScreen");
            }}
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
          <TouchableOpacity style={styles.googleButton} onPress={handleGoogleSignIn}>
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
              {" "}Đăng ký
            </Typography>
          </Typography>
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}
