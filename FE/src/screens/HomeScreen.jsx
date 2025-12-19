import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  SafeAreaView,
} from "react-native";
import { AppColors, AppSizes, AppFonts, getTheme } from "../constants/theme";
import { useSelector } from "react-redux";
import AppHeader from "../components/AppHeader";
import Toast from "react-native-toast-message";
import { io } from "socket.io-client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";

const HomeScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState([]);
  const { t } = useTranslation();
  const [unreadCount, setUnreadCount] = useState(0);
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  useEffect(() => {
    const initSocket = async () => {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      const socket = io("http://10.121.237.85:3000", {
        auth: { token },
        transports: ["websocket"],
      });

      socket.on("connect", () => console.log("Socket connected:", socket.id));

      socket.on("notification", (data) => {
        // Hiển thị Toast
        Toast.show({
          type:
            data.type === "chat"
              ? "info"
              : data.type === "booking"
              ? "success"
              : "info",
          text1: data.title,
          text2: data.body,
          position: "top",
          visibilityTime: 4000,
        });

        // Lưu vào danh sách notifications và tăng badge
        setNotifications((prev) => [data, ...prev]);
        setUnreadCount((prev) => prev + 1);
      });

      socket.on("disconnect", () => console.log("Socket disconnected"));
    };

    initSocket();
  }, []);

  // -----------------------------
  // Dữ liệu mẫu
  // -----------------------------
  const categories = [
    {
      id: 1,
      title: t("home.categories.walkinSlots"),
      color: "#E8FF38",
      borderColor: "#DEDE32",
      route: "SlotListScreen"
    },
    {
      id: 2,
      title: t("home.categories.courts"),
      color: "#7EFF4F",
      borderColor: "#00A71F",
      route: "CourtList" 
    },
    {
      id: 3,
      title: t("home.categories.groups"),
      color: "#5990FF",
      borderColor: "#002687",
      route: "GroupListScreen",
    },
  ];

  const nearbySlots = [
    "123/45 Đường Nguyễn Văn Linh, Phường 10, Quận 7, TP.HCM",
    "Lô A2-11 KDC Vạn Phúc, Đại lộ Phạm Văn Đồng, TP. Thủ Đức",
    "Số 99 Đường Lê Lợi, Quận Hải Châu, TP. Đà Nẵng",
  ];

  const vipSlots = [
    "123/45 Đường Nguyễn Văn Linh, Phường 10, Quận 7, TP.HCM",
    "Lô A2-11 KDC Vạn Phúc, Đại lộ Phạm Văn Đồng, TP. Thủ Đức",
    "Số 99 Đường Lê Lợi, Quận Hải Châu, TP. Đà Nẵng",
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.cardBg }]}>
      {/* Header */}
      <AppHeader
        title={t("home.title")}
        unread={unreadCount}
        onPressNotifications={() => {
          navigation.navigate("NotificationsScreen", { notifications });
          setUnreadCount(0);
        }}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Categories */}
        <View style={styles.categoriesContainer}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={styles.categoryButton}
              onPress={() =>
                category.route ? navigation.navigate(category.route) : null
              }
            >
              <View
                style={[
                  styles.categoryCircle,
                  {
                    backgroundColor: category.color,
                    borderColor: category.borderColor,
                  },
                ]}
              >
                <Image
                  source={{ uri: "https://placehold.co/50x50" }}
                  style={styles.categoryIcon}
                />
              </View>
              <Text style={[styles.categoryText, { color: theme.textPrimary }]}>
                {category.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Nearby Slots */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            {t("home.sections.nearbySlots")}
          </Text>
          <View style={styles.locationList}>
            {nearbySlots.map((loc, index) => (
              <View key={index}>
                <TouchableOpacity
                  style={styles.locationItem}
                  onPress={() => navigation.navigate("SlotDetailScreen")}
                >
                  <Image
                    source={{ uri: "https://placehold.co/20x20" }}
                    style={styles.locationIcon}
                  />
                  <Text
                    style={[styles.locationText, { color: theme.textPrimary }]}
                  >
                    {loc}
                  </Text>
                </TouchableOpacity>
                {index < nearbySlots.length - 1 && (
                  <View style={styles.separator} />
                )}
              </View>
            ))}
          </View>
        </View>

        {/* VIP Slots */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            {t("home.sections.vipSlots")}
          </Text>
          <View style={styles.locationList}>
            {vipSlots.map((loc, index) => (
              <View key={index}>
                <TouchableOpacity
                  style={styles.locationItem}
                  onPress={() => navigation.navigate("SlotDetailScreen")}
                >
                  <Image
                    source={{ uri: "https://placehold.co/20x20" }}
                    style={styles.locationIcon}
                  />
                  <Text
                    style={[styles.locationText, { color: theme.textPrimary }]}
                  >
                    {loc}
                  </Text>
                </TouchableOpacity>
                {index < vipSlots.length - 1 && (
                  <View style={styles.separator} />
                )}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Toast */}
      <Toast />
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white
  },
  scrollView: {
    flex: 1
  },
  categoriesContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: AppSizes.xl,
    paddingHorizontal: AppSizes.md,
  },
  categoryButton: {
    alignItems: "center"
  },
  categoryCircle: {
    width: 85,
    height: 85,
    borderRadius: AppSizes.radiusFull,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.85,
  },
  categoryIcon: {
    width: 50,
    height: 50
  },
  categoryText: {
    marginTop: AppSizes.md,
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    textAlign: "center",
  },
  section: {
    marginHorizontal: AppSizes.lg,
    marginBottom: AppSizes.xl,
    backgroundColor: 'rgba(204, 250, 190, 0.90)',
    borderRadius: AppSizes.radiusLg,
    borderWidth: 1,
    borderColor: AppColors.secondary,
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.md,
  },
  locationList: {
    paddingHorizontal: AppSizes.sm
  },
  locationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: AppSizes.md,
  },
  locationIcon: {
    width: 20,
    height: 20,
    marginRight: AppSizes.md
  },
  locationText: {
    flex: 1,
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.medium,
    color: AppColors.textPrimary,
    lineHeight: 18,
  },
  separator: {
    height: 1,
    backgroundColor: AppColors.gray300,
    marginLeft: AppSizes.xxxl + 4
  },
});