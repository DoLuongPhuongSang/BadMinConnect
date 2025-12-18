import React, { useEffect } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  StyleSheet,
  View,
} from "react-native";
import { Provider } from "react-redux";
import { useFonts } from "expo-font";
import { AppStackNavigator } from "./src/navigations/AppNavigator";
import { rootStoreReduxToolkit } from "./store/store";
import { SocketProvider } from "./src/contexts/SocketContext";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { NotificationProvider } from "./src/contexts/NotificationContext";
import { useSelector } from "react-redux";
import { getTheme } from "./src/constants/theme";

export default function App() {
  const [fontsLoaded] = useFonts({
    "Roboto-Bold": require("./src/assets/fonts/static/Roboto-Bold.ttf"),
    "Roboto-Medium": require("./src/assets/fonts/static/Roboto-Medium.ttf"),
    "Roboto-Light": require("./src/assets/fonts/static/Roboto-Light.ttf"),
    "Montserrat-Regular": require("./src/assets/fonts/static/Montserrat-Regular.ttf"),
    "Montserrat-Medium": require("./src/assets/fonts/static/Montserrat-Medium.ttf"),
    "Montserrat-SemiBold": require("./src/assets/fonts/static/Montserrat-SemiBold.ttf"),
    "Montserrat-Bold": require("./src/assets/fonts/static/Montserrat-Bold.ttf"),
    "Montserrat-ExtraBold": require("./src/assets/fonts/static/Montserrat-ExtraBold.ttf"),
  });

  if (!fontsLoaded) return <ActivityIndicator size="large" />;

  return (
    <Provider store={rootStoreReduxToolkit}>
      <SocketProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </SocketProvider>
    </Provider>
  );
}
function AppContent() {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style={darkMode ? "light" : "dark"} />

      <ImageBackground
        source={theme.backgroundImage1}
        style={styles.background}
        resizeMode="cover"
      >
        <AppStackNavigator />
      </ImageBackground>

      <Toast />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#000" },
  background: { flex: 1 },
  contentContainer: { flex: 1, justifyContent: "center" },
});
