import { Alert, Image, StyleSheet, Text, View } from "react-native";
import React, { useState } from "react";
import { s, vs } from "react-native-size-matters";
import { useNavigation } from "@react-navigation/native";
import AppSafeView from "../../components/AppSafeView";
import AppButton from "../../components/AppButton";
import { useDispatch } from "react-redux";
import { changeToken } from "../../../store/reducers/authReducer";

const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();

  const navigation = useNavigation();

  const handleLogin = () => {
    dispatch(changeToken(true));
  };

  return (
    <AppSafeView style={styles.container}>
      <AppButton title={"Login"} onPress={handleLogin} />
    </AppSafeView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingHorizontal: s(12),
    // backgroundColor: "yellow",
  },
  appLogo: {
    height: vs(150),
    width: s(150),
  },
  appName: {
    marginBottom: vs(10),
  },
  signUpButton: {
    borderWidth: 1,
    marginTop: vs(15),
  },
});
