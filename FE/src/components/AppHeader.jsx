import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { AppColors, AppSizes, AppFonts } from "../constants/theme";

export default function AppHeader({
  title = "BadMinConnect",
  unread = 0,
  onPressNotifications,
}) {
  return (
    <LinearGradient
      colors={["#C9FF94", "#7CB342", "#2D6A4F"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <Image source={{ uri: "../images/App_Logo.png" }} style={styles.logo} />

      <View style={styles.titleWrap}>
        <Text style={styles.title}>{title}</Text>
      </View>

      <TouchableOpacity
        style={styles.notifyWrap}
        onPress={onPressNotifications}
      >
        <View style={styles.notifyCircle}>
          <Ionicons name="notifications-outline" size={20} color={AppColors.white} />
        </View>
        {unread > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unread}</Text>
          </View>
        )}
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 68,
    paddingHorizontal: AppSizes.lg,
    paddingTop: AppSizes.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: AppColors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  logo: {
    width: 50,
    height: 50,
    borderRadius: AppSizes.radiusMd
  },
  titleWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  title: {
    color: AppColors.white,
    fontSize: AppFonts.xl,
    fontWeight: AppFonts.bold
  },
  notifyWrap: {
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  notifyCircle: {
    width: 36,
    height: 36,
    borderRadius: AppSizes.radiusFull,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    right: AppSizes.xs,
    top: AppSizes.xs,
    backgroundColor: AppColors.error,
    minWidth: 18,
    height: 18,
    borderRadius: AppSizes.radiusFull,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: AppSizes.xxs,
  },
  badgeText: {
    color: AppColors.white,
    fontSize: AppFonts.xs,
    fontWeight: AppFonts.bold
  },
});
