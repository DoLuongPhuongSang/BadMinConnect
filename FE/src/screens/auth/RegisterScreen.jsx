import React, { useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
} from "react-native";
import { Typography } from "../../components/ui/Typography";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useNavigation } from "@react-navigation/native";
import { styles as authStyles } from "../../styles/authStyles";
import { authService } from "../../services/authService";
import useForm from "../../hooks/useForm";
import Logo from "../../images/Logo_dk_dn_qmk.svg";
import { useTranslation } from "react-i18next";

export default function RegisterScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Validation function
  const validateRegister = (values) => {
    const newErrors = {};

    // Username validation
    if (!values.username.trim()) newErrors.username = t("auth.validation.usernameRequired");
    else if (values.username.trim().length < 3) newErrors.username = t("auth.validation.usernameMinLength");
    else if (values.username.trim().length > 50) newErrors.username = t("auth.validation.usernameMaxLength");

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!values.email.trim()) newErrors.email = t("auth.validation.emailRequired");
    else if (!emailRegex.test(values.email)) newErrors.email = t("auth.validation.emailInvalid");

    // Password validation
    if (!values.password) newErrors.password = t("auth.validation.passwordRequired");
    else if (values.password.length < 6) newErrors.password = t("auth.validation.passwordMinLength");
    else if (values.password.length > 100) newErrors.password = t("auth.validation.passwordMaxLength");
    else {
      const hasUpperCase = /[A-Z]/.test(values.password);
      const hasLowerCase = /[a-z]/.test(values.password);
      const hasNumber = /[0-9]/.test(values.password);
      if (!hasUpperCase || !hasLowerCase || !hasNumber)
        newErrors.password = t("auth.validation.passwordComplexity");
    }

    // Phone validation
    const cleanPhone = values.phone.replace(/[\s\-\(\)]/g, "");
    const phoneRegex = /^(\+84|0)[3|5|7|8|9][0-9]{8}$/;
    if (!values.phone.trim()) newErrors.phone = t("auth.validation.phoneRequired");
    else if (!phoneRegex.test(cleanPhone)) newErrors.phone = t("auth.validation.phoneInvalid");

    // Gender validation
    if (!values.gender) newErrors.gender = t("auth.validation.genderRequired");

    return newErrors;
  };

  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm(
      { username: "", email: "", password: "", phone: "", gender: "" },
      validateRegister
    );

  const onChangeDate = (_, selectedDate) => {
    if (selectedDate) {
      setShowPicker(false);
      setDate(selectedDate);
    }
  };

  const formatDate = (d) => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;

  const handleGenderSelect = (selectedGender) => handleChange("gender")(selectedGender);

  const onSubmit = async (formData) => {
    setIsLoading(true);
    try {
      const registerData = {
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone.replace(/[\s\-\(\)]/g, ""),
        dateOfBirth: `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`,
        gender: formData.gender,
      };
      await authService.register(registerData);
      Alert.alert(t("common.success"), t("auth.register.registerSuccess"), [
        { text: t("common.ok"), onPress: () => navigation.navigate("LoginScreen") },
      ]);
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) setErrors(error.response.data.errors);
      else Alert.alert(t("common.error"), error.response?.data?.message || error.message || t("auth.register.registerFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ImageBackground source={require("../../images/background1.png")} style={authStyles.background} resizeMode="cover">
        <ScrollView contentContainerStyle={authStyles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Logo */}
          <View style={authStyles.logoContainer}><Logo width={120} height={120} /></View>

          <Typography variant="heading1" style={authStyles.headingCenter}>{t("auth.register.title")}</Typography>

          {/* Username */}
          <Input ref={inputRefs.username} label={t("auth.register.usernameLabel")} placeholder={t("auth.register.usernamePlaceholder")} value={values.username} onChangeText={handleChange("username")} />
          {errors.username && <Typography variant="smallText" style={authStyles.errorText}>{errors.username}</Typography>}

          {/* Email */}
          <Input label={t("auth.register.emailLabel")} placeholder={t("auth.register.emailPlaceholder")} value={values.email} onChangeText={handleChange("email")} />
          {errors.email && <Typography variant="smallText" style={authStyles.errorText}>{errors.email}</Typography>}

          {/* Password */}
          <View style={authStyles.passwordContainer}>
            <Input label={t("auth.register.passwordLabel")} placeholder={t("auth.register.passwordPlaceholder")} secureTextEntry={!showPassword} value={values.password} onChangeText={handleChange("password")} />
            <TouchableOpacity style={authStyles.eyeIcon} onPress={() => setShowPassword(!showPassword)}>
              <Image source={showPassword ? require("../../images/eye.png") : require("../../images/eye-off.png")} style={authStyles.eyeIconImage} />
            </TouchableOpacity>
          </View>
          {errors.password && <Typography variant="smallText" style={authStyles.errorText}>{errors.password}</Typography>}

          {/* Phone */}
          <Input label={t("auth.register.phoneLabel")} placeholder={t("auth.register.phonePlaceholder")} value={values.phone} onChangeText={handleChange("phone")} />
          {errors.phone && <Typography variant="smallText" style={authStyles.errorText}>{errors.phone}</Typography>}

          {/* Date of Birth */}
          <TouchableOpacity onPress={() => setShowPicker(true)}>
            <Input label={t("auth.register.dateOfBirthLabel")} defaultValue={formatDate(date)} editable={false} />
          </TouchableOpacity>
          {showPicker && <DateTimePicker value={date} mode="date" display="default" onChange={onChangeDate} />}

          {/* Gender */}
          <Typography variant="label" style={authStyles.label}>{t("auth.register.genderLabel")}</Typography>
          <View style={authStyles.genderContainer}>
            {[
              { value: "Nam", label: t("auth.register.genderMale") },
              { value: "Nữ", label: t("auth.register.genderFemale") },
              { value: "Khác", label: t("auth.register.genderOther") }
            ].map((option) => (
              <TouchableOpacity key={option.value} style={authStyles.genderOption} onPress={() => handleGenderSelect(option.value)}>
                <View style={authStyles.radioOuter}>{values.gender === option.value && <View style={authStyles.radioInner} />}</View>
                <Typography variant="mediumText">{option.label}</Typography>
              </TouchableOpacity>
            ))}
          </View>
          {errors.gender && <Typography variant="smallText" style={authStyles.errorText}>{errors.gender}</Typography>}

          {/* Register button */}
          <Button title={isLoading ? t("auth.register.registerButtonLoading") : t("auth.register.registerButton")} onPress={handleSubmit(onSubmit)} disabled={isLoading} />

          {/* Login link */}
          <Typography variant="smallText" style={authStyles.smallTextCenter}>
            {t("auth.register.hasAccount")}
            <Typography variant="link" onPress={() => navigation.navigate("LoginScreen")} style={authStyles.registerLink}> {t("auth.register.login")}</Typography>
          </Typography>
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}
