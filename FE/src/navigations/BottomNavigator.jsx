import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeScreen from "../screens/HomeScreen";
import SearchScreen from "../screens/SearchScreen";
import PlayerListScreen from "../screens/PlayerListScreen";
import ChatScreen from "../screens/ChatScreen";
import ProfileScreen from "../screens/ProfileScreen";
import PostSlotScreen from "../screens/PostSlotScreen";
import { Ionicons } from "@expo/vector-icons";
import { AppColors } from "../constants/theme.js";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Platform,
} from "react-native";

const Bottom = createBottomTabNavigator();

const CustomTabBar = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets();
  const focusedIndex = state.index;

  const chatIndex = state.routes.findIndex((r) => r.name === "Chat");
  const isChatActive = focusedIndex === chatIndex;

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={[
        styles.tabBarContainer,
        { paddingBottom: insets.bottom ? insets.bottom : 8 },
        isChatActive && {
          backgroundColor: AppColors.primaryDark,
          borderTopColor: AppColors.primaryDark,
        },
      ]}
    >
      <View style={styles.tabBarRow}>
        {state.routes.map((route, index) => {
          if (route.name === "PostSlot") {
            return (
              <View
                key={route.key}
                style={styles.centerSlot}
                pointerEvents="box-none"
              >
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => navigation.navigate("PostSlot")}
                  style={styles.fabContainer}
                >
                  <LinearGradient
                    colors={[AppColors.secondaryLight, AppColors.secondary]}
                    style={styles.fab}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.fabPlus}>+</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <Text
                  style={[
                    styles.label,
                    {
                      marginTop: 6,
                      color: isChatActive ? "white" : AppColors.textSecondary,
                    },
                  ]}
                >
                  Đăng slot
                </Text>
              </View>
            );
          }

          const { options } = descriptors[route.key];
          const label = options.tabBarLabel ?? options.title ?? route.name;
          const isFocused = focusedIndex === index;

          // icon mapping đã sửa
          let iconName = "home";
          if (route.name === "Home")
            iconName = isFocused ? "home" : "home-outline";
          if (route.name === "Search")
            iconName = isFocused ? "search" : "search-outline";
          if (route.name === "Chat")
            iconName = isFocused ? "chatbubbles" : "chatbubbles-outline";
          if (route.name === "Profile")
            iconName = isFocused ? "person" : "person-outline";

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              style={styles.tabItem}
              key={route.key}
              activeOpacity={0.8}
            >
              <Ionicons
                name={iconName}
                size={22}
                color={
                  isChatActive
                    ? isFocused
                      ? "white"
                      : "#99A1AF"
                    : isFocused
                    ? AppColors.primary
                    : AppColors.gray500
                }
              />
              <Text
                style={[
                  styles.label,
                  {
                    color: isChatActive
                      ? isFocused
                        ? "white"
                        : "#99A1AF"
                      : isFocused
                      ? AppColors.primary
                      : AppColors.gray500,
                  },
                ]}
              >
                {label}
              </Text>

              {options.tabBarBadge ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{options.tabBarBadge}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

const BottomNavigator = () => {
  return (
    <Bottom.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Bottom.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: "Home" }}
      />

      {/* Đã sửa: Search mở SearchScreen */}
      <Bottom.Screen
        name="Search"
        component={SearchScreen}
        options={{ tabBarLabel: "Search" }}
      />

      {/* center action */}
      <Bottom.Screen
        name="PostSlot"
        component={PostSlotScreen}
        options={{ tabBarLabel: "Đăng slot" }}
      />

      <Bottom.Screen
        name="Chat"
        component={ChatScreen}
        options={{ tabBarLabel: "Chat" }}
      />

      <Bottom.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: "Profile" }}
      />
    </Bottom.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: AppColors.white,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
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
    justifyContent: "flex-start",
    marginTop: -10,
  },
  fabContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: AppColors.secondary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0D532B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.15)",
  },
  fabPlus: {
    color: "white",
    fontSize: 26,
    fontWeight: "700",
  },
  badge: {
    position: "absolute",
    right: 22,
    top: 6,
    backgroundColor: AppColors.badgeRed,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: AppColors.white,
    fontSize: 10,
    fontWeight: "600",
  },
});

export default BottomNavigator;
