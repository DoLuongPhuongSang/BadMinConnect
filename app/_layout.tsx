import { Slot } from 'expo-router';
import { useFonts } from 'expo-font';
import { View, ActivityIndicator } from 'react-native';
import { FONTS } from '@/src/assets/fonts';
import { COLORS } from '@/src/styles';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONTS);

  // Show loading screen while fonts are loading
  if (!fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: COLORS.background,
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // Handle font loading error (optional)
  if (fontError) {
    console.warn('Font loading error:', fontError);
  }

  return <Slot />;
}
