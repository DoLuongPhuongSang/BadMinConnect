import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";

import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";

import HomeScreen from "../screens/HomeScreen";
import SearchScreen from "../screens/SearchScreen";
import ChatScreen from "../screens/ChatScreen";
import ProfileScreen from "../screens/ProfileScreen";
import PostSlotScreen from "../screens/PostSlotScreen";
import { AppColors, getTheme } from "../constants/theme";
import { AppColors, getTheme } from "../constants/theme";

const Bottom = createBottomTabNavigator();

/* ---------------------- CUSTOM TAB BAR ---------------------- */
/* ---------------------- CUSTOM TAB BAR ---------------------- */
const CustomTabBar = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets();
  const focusedIndex = state.index;

    // 🌙 LẤY DARK MODE TỪ REDUX
    const darkMode = useSelector((state) => state.ui.darkMode);
    const theme = getTheme(darkMode);

    const activeColor = theme.navActive;
    const inactiveColor = theme.navInactive;
    const backgroundColor = theme.navBg;
    // 🌙 LẤY DARK MODE TỪ REDUX
    const darkMode = useSelector((state) => state.ui.darkMode);
    const theme = getTheme(darkMode);

    const activeColor = theme.navActive;
    const inactiveColor = theme.navInactive;
    const backgroundColor = theme.navBg;

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={[
        styles.tabBarContainer,
        {
          paddingBottom: insets.bottom || 8,
          backgroundColor,
          borderTopColor: backgroundColor,
        {
          paddingBottom: insets.bottom || 8,
          backgroundColor,
          borderTopColor: backgroundColor,
        },
      ]}
    >
      <View style={styles.tabBarRow}>
        {state.routes.map((route, index) => {
          /* ---------- CENTER FAB ---------- */
          /* ---------- CENTER FAB ---------- */
          if (route.name === "PostSlot") {
            return (
              <View key={route.key} style={styles.centerSlot}>
              <View key={route.key} style={styles.centerSlot}>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => navigation.navigate("PostSlot")}
                >
                  <LinearGradient
                    colors={[
                      AppColors.secondaryLight,
                      AppColors.secondary,
                    ]}
                    colors={[
                      AppColors.secondaryLight,
                      AppColors.secondary,
                    ]}
                    style={styles.fab}
                  >
                    <Text style={styles.fabPlus}>+</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <Text
                  style={[
                    styles.label,
                    { color: inactiveColor, marginTop: 6 },
                    { color: inactiveColor, marginTop: 6 },
                  ]}
                >
                  Đăng slot
                </Text>
              </View>
            );
          }

          const { options } = descriptors[route.key];
          const label = options.tabBarLabel ?? route.name;
          const label = options.tabBarLabel ?? route.name;
          const isFocused = focusedIndex === index;

          let iconName = "home-outline";
          let iconName = "home-outline";
          if (route.name === "Home")
            iconName = isFocused ? "home" : "home-outline";
          if (route.name === "Search")
            iconName = isFocused ? "search" : "search-outline";
          if (route.name === "Chat")
            iconName = isFocused
              ? "chatbubbles"
              : "chatbubbles-outline";
            iconName = isFocused
              ? "chatbubbles"
              : "chatbubbles-outline";
          if (route.name === "Profile")
            iconName = isFocused ? "person" : "person-outline";

          const onPress = () => {
            if (!isFocused) navigation.navigate(route.name);
            if (!isFocused) navigation.navigate(route.name);
          };

          return (
            <TouchableOpacity
              key={route.key}
              key={route.key}
              onPress={onPress}
              style={styles.tabItem}
              activeOpacity={0.8}
            >
              <Ionicons
                name={iconName}
                size={22}
                color={isFocused ? activeColor : inactiveColor}
                color={isFocused ? activeColor : inactiveColor}
              />
              <Text
                style={[
                  styles.label,
                  { color: isFocused ? activeColor : inactiveColor },
                  { color: isFocused ? activeColor : inactiveColor },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

/* ---------------------- NAVIGATOR ---------------------- */
/* ---------------------- NAVIGATOR ---------------------- */
const BottomNavigator = () => {
  return (
    <Bottom.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Bottom.Screen name="Home" component={HomeScreen} />
      <Bottom.Screen name="Search" component={SearchScreen} />
      <Bottom.Screen name="PostSlot" component={PostSlotScreen} />
      <Bottom.Screen name="Chat" component={ChatScreen} />
      <Bottom.Screen name="Profile" component={ProfileScreen} />
      <Bottom.Screen name="Home" component={HomeScreen} />
      <Bottom.Screen name="Search" component={SearchScreen} />
      <Bottom.Screen name="PostSlot" component={PostSlotScreen} />
      <Bottom.Screen name="Chat" component={ChatScreen} />
      <Bottom.Screen name="Profile" component={ProfileScreen} />
    </Bottom.Navigator>
  );
};

export default BottomNavigator;

/* ---------------------- STYLES ---------------------- */
export default BottomNavigator;

/* ---------------------- STYLES ---------------------- */
const styles = StyleSheet.create({
  tabBarContainer: {
    borderTopWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 10,
  },
  tabBarRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    height: 72,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 11,
    marginTop: 6,
    fontWeight: "500",
  },
  centerSlot: {
    width: 80,
    alignItems: "center",
    marginTop: -10,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
  },
  fabPlus: {
    color: "white",
    fontSize: 26,
    fontWeight: "700",
  },
});