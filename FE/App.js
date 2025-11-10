import { StatusBar } from "expo-status-bar";
import {
  ActivityIndicator,
  Button,
  FlatList,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  View,
} from "react-native";
import axios from "axios";
import { useState } from "react";
import AppSafeView from "./src/components/AppSafeView";
import AppText from "./src/components/AppText";
import AppButton from "./src/components/AppButton";
import { AppColors } from "./src/styles/colors";
import AppTextInput from "./src/components/AppTextInput";
import LoginScreen from "./src/screens/auth/LoginScreen";
import { Provider } from "react-redux";
import { AppStackNavigator } from "./src/navigations/AppNavigator";
import { rootStoreReduxToolkit } from "./store/store";
import { useFonts } from "expo-font";
import { useSocket } from "./src/hooks/useSocket";
import { SocketProvider } from "./src/contexts/SocketContext";

export default function App() {
  const [fontsLoaded, error] = useFonts({
    "Roboto-Bold": require("./src/assets/fonts/static/Roboto-Bold.ttf"),
    "Roboto-Medium": require("./src/assets/fonts/static/Roboto-Medium.ttf"),
    "Roboto-Light": require("./src/assets/fonts/static/Roboto-Light.ttf"),
  });

  if (!fontsLoaded) {
    return <ActivityIndicator size={"large"} />;
  }

  return (
    <ImageBackground
      source={require("./assets/background.png")}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <Provider store={rootStoreReduxToolkit}>
        <SocketProvider>
          <AppStackNavigator />
        </SocketProvider>
      </Provider>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 50,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  textStyle: {
    fontSize: 20,
    fontWeight: "bold",
  },
});
