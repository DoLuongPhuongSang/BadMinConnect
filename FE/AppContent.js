// AppContent.js - File mới
import { useSelector } from 'react-redux';
import { ImageBackground, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AppStackNavigator } from './src/navigations/AppNavigator';
import Toast from 'react-native-toast-message';
import { getTheme } from './src/constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AppContent() {
  const darkMode = useSelector((state) => {
    if (!state || !state.ui) return false; 
    return state.ui.darkMode;
  });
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
});