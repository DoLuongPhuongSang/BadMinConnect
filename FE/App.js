import {
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";
import { Provider } from "react-redux"; 
import { useFonts } from "expo-font";
import { rootStoreReduxToolkit } from "./store/store";
import { SocketProvider } from "./src/contexts/SocketContext";
import { NotificationProvider } from "./src/contexts/NotificationContext";
import AppContent from "./AppContent";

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

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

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

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#000" },
  background: { flex: 1 },
  contentContainer: { flex: 1, justifyContent: "center" },
});