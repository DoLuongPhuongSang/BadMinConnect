import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { Button } from "react-native-paper";
import AppButton from "../components/AppButton";
import { useDispatch } from "react-redux";
import { changeToken } from "../../store/reducers/authReducer";
import { authService } from "../services/authService";

const ProfileScreen = () => {
  const dispatch = useDispatch();
  const handleLogout = async () => {
    try {
      // Call authService.logout() to properly clean up
      await authService.logout();
      // Update Redux store
      dispatch(changeToken(false));
    } catch (error) {
      console.error("Logout error:", error);
      // Even if API fails, still clear local state
      dispatch(changeToken(false));
    }
  };
  return (
    <View style={styles.container}>
      <Text>ProfileScreen</Text>
      <AppButton title="Đăng xuất" onPress={handleLogout} />
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
