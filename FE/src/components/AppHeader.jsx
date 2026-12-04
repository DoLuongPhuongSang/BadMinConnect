import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { AppColors } from "../constants/theme";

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
          <Ionicons name="notifications-outline" size={20} color="#fff" />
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
    paddingHorizontal: 16,
    paddingTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#0D532B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  logo: { width: 50, height: 50, borderRadius: 8 },
  titleWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { color: "#fff", fontSize: 20, fontWeight: "700" },
  notifyWrap: {
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  notifyCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    right: 6,
    top: 6,
    backgroundColor: "#FB2C36",
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
});
