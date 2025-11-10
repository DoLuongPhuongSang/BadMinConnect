import React, { useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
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

export default function RegisterScreen() {
  const navigation = useNavigation();
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Validation function
  const validateRegister = (values) => {
    const newErrors = {};

    // Username validation
    if (!values.username.trim()) {
      newErrors.username = "Tên người dùng là bắt buộc";
    } else if (values.username.trim().length < 3) {
      newErrors.username = "Tên người dùng phải có ít nhất 3 ký tự";
    } else if (values.username.trim().length > 50) {
      newErrors.username = "Tên người dùng không được quá 50 ký tự";
    }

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
    } else if (values.password.length > 100) {
      newErrors.password = "Mật khẩu không được quá 100 ký tự";
    } else {
      const hasUpperCase = /[A-Z]/.test(values.password);
      const hasLowerCase = /[a-z]/.test(values.password);
      const hasNumber = /[0-9]/.test(values.password);

      if (!hasUpperCase || !hasLowerCase || !hasNumber) {
        newErrors.password = "Mật khẩu phải có chữ hoa, chữ thường và số";
      }
    }

    // Phone validation
    const cleanPhone = values.phone.replace(/[\s\-\(\)]/g, "");
    const phoneRegex = /^(\+84|0)[3|5|7|8|9][0-9]{8}$/;
    if (!values.phone.trim()) {
      newErrors.phone = "Số điện thoại là bắt buộc";
    } else if (!phoneRegex.test(cleanPhone)) {
      newErrors.phone = "Số điện thoại không hợp lệ";
    }

    // Gender validation
    if (!values.gender) {
      newErrors.gender = "Vui lòng chọn giới tính";
    }

    return newErrors;
  };

  // Use custom hook
  const { values, errors, inputRefs, handleChange, handleSubmit, setErrors } =
    useForm(
      {
        username: "",
        email: "",
        password: "",
        phone: "",
        gender: "",
      },
      validateRegister
    );

  const onChangeDate = (_, selectedDate) => {
    if (selectedDate) {
      setShowPicker(false);
      setDate(selectedDate);
    }
  };

  const formatDate = (d) => {
    return `${String(d.getDate()).padStart(2, "0")}/${String(
      d.getMonth() + 1
    ).padStart(2, "0")}/${d.getFullYear()}`;
  };

  const formatDateForAPI = (d) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const handleGenderSelect = (selectedGender) => {
    handleChange("gender")(selectedGender);
  };

  // Submit callback
  const onSubmit = async (formData) => {
    setIsLoading(true);

    try {
      const registerData = {
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone.replace(/[\s\-\(\)]/g, ""),
        dateOfBirth: formatDateForAPI(date),
        gender: formData.gender,
      };

      const response = await authService.register(registerData);

      Alert.alert("Thành công", "Đăng ký tài khoản thành công!", [
        {
          text: "OK",
          onPress: () => navigation.navigate("LoginScreen"),
        },
      ]);
    } catch (error) {
      console.error("Register error:", error);

      // Hiển thị error từ backend
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Đăng ký thất bại. Vui lòng thử lại sau.";

        Alert.alert("Lỗi", errorMessage);
      }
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
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Typography variant="heading1" style={styles.heading}>
          ĐĂNG KÝ
        </Typography>

        {/* Username */}
        <Input
          ref={inputRefs.username}
          label="Tên người dùng"
          placeholder="Nhập tên người dùng của bạn"
          value={values.username}
          onChangeText={handleChange("username")}
        />
        {errors.username && (
          <Typography variant="smallText" style={styles.errorText}>
            {errors.username}
          </Typography>
        )}

        {/* Email */}
        <Input
          ref={inputRefs.email}
          label="Địa chỉ email"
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

        {/* Phone */}
        <Input
          ref={inputRefs.phone}
          label="Số điện thoại"
          placeholder="+84"
          value={values.phone}
          onChangeText={handleChange("phone")}
          keyboardType="phone-pad"
        />
        {errors.phone && (
          <Typography variant="smallText" style={styles.errorText}>
            {errors.phone}
          </Typography>
        )}

        {/* Date of Birth */}
        <TouchableOpacity onPress={() => setShowPicker(true)}>
          <Input
            label="Ngày sinh"
            defaultValue={formatDate(date)}
            editable={false}
          />
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="default"
            onChange={onChangeDate}
          />
        )}

        {/* Gender */}
        <Typography variant="label" style={styles.genderLabel}>
          Giới tính
        </Typography>
        <View style={styles.genderContainer}>
          {["Nam", "Nữ", "Khác"].map((option) => (
            <TouchableOpacity
              key={option}
              style={styles.genderOption}
              onPress={() => handleGenderSelect(option)}
            >
              <View style={styles.radioOuter}>
                {values.gender === option && <View style={styles.radioInner} />}
              </View>
              <Typography variant="mediumText">{option}</Typography>
            </TouchableOpacity>
          ))}
        </View>
        {errors.gender && (
          <Typography variant="smallText" style={styles.errorText}>
            {errors.gender}
          </Typography>
        )}

        {/* Submit Button */}
        <Button
          title={isLoading ? "Đang đăng ký..." : "Đăng ký"}
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
          style={styles.submitButton}
        />

        <Typography variant="smallText" style={styles.footerText}>
          Đã có tài khoản rồi?
          <Typography
            variant="link"
            onPress={() => navigation.navigate("LoginScreen")}
            style={styles.linkText}
          >
            {" "}
            Đăng nhập
          </Typography>
        </Typography>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  scrollContainer: {
    ...authStyles.container,
    paddingTop: 130,
  },
  heading: {
    textAlign: "center",
    marginBottom: 4,
  },
  errorText: {
    color: "red",
    marginBottom: 8,
  },
  genderLabel: {
    marginBottom: 8,
  },
  genderContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  genderOption: {
    flexDirection: "row",
    alignItems: "center",
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 6,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#000",
  },
  submitButton: {
    marginTop: 0,
  },
  footerText: {
    marginTop: 8,
    textAlign: "center",
  },
  linkText: {
    fontSize: 14,
    color: "#FE814B",
  },
});
