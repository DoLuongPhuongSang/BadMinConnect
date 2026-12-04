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
import { Ionicons } from "@expo/vector-icons";
import { AppColors, AppSizes, AppFonts, getTheme } from "../constants/theme";
import { useSelector } from "react-redux";
import AppHeader from "../components/AppHeader";
import Toast from "react-native-toast-message";
import { useTranslation } from "react-i18next";
import socketService from "../services/socketService";

const HomeScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState([]);
  const { t } = useTranslation();
  const [unreadCount, setUnreadCount] = useState(0);
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  useEffect(() => {
    const initSocket = async () => {
      try {
        // Sử dụng socketService đã được cấu hình với production URL
        await socketService.connect();

        // Lắng nghe notification events
        const handleNotification = (data) => {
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
        };

        socketService.onNotification(handleNotification);

        // Cleanup khi component unmount
        return () => {
          socketService.offNotification(handleNotification);
        };
      } catch (error) {
        console.error("Failed to initialize socket:", error);
      }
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
      route: "SlotListScreen",
      icon: "time-outline",
    },
    {
      id: 2,
      title: t("home.categories.courts"),
      color: "#7EFF4F",
      borderColor: "#00A71F",
      route: "CourtList",
      icon: "home-outline",
    },
    {
      id: 3,
      title: t("home.categories.groups"),
      color: "#5990FF",
      borderColor: "#002687",
      route: "GroupListScreen",
      icon: "people-outline",
    },
    {
      id: 4,
      title: t("home.categories.scoreTracking") || "Theo dõi điểm",
      color: "#FF6B6B",
      borderColor: "#D32F2F",
      route: "ScoreTrackingScreen",
      icon: "tennisball-outline",
    },
    {
      id: 5,
      title: t("home.categories.tournaments") || "Giải đấu",
      color: "#AB47BC",
      borderColor: "#7B1FA2",
      route: "TournamentListScreen",
      icon: "trophy-outline",
    },
    {
      id: 6,
      title: t("home.categories.activity") || "Hoạt động",
      color: "#FF9800",
      borderColor: "#E65100",
      route: "ActivityFeedScreen",
      icon: "list-outline",
    },
    {
      id: 7,
      title: t("home.categories.achievements") || "Thành tích",
      color: "#4CAF50",
      borderColor: "#2E7D32",
      route: "AchievementsScreen",
      icon: "medal-outline",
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
        <View style={styles.categoriesSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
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
                  <Ionicons
                    name={category.icon}
                    size={50}
                    color={AppColors.white}
                  />
                </View>
                <Text
                  style={[styles.categoryText, { color: theme.textPrimary }]}
                >
                  {category.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Nearby Slots */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t("home.sections.nearbySlots")}
          </Text>
          <View style={styles.locationList}>
            {nearbySlots.map((loc, index) => (
              <View key={index}>
                <TouchableOpacity
                  style={styles.locationItem}
                  onPress={() => navigation.navigate("SlotDetailScreen")}
                >
                  <Ionicons
                    name="location"
                    size={20}
                    color={AppColors.secondary}
                    style={styles.locationIcon}
                  />
                  <Text style={styles.locationText}>{loc}</Text>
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
          <Text style={styles.sectionTitle}>{t("home.sections.vipSlots")}</Text>
          <View style={styles.locationList}>
            {vipSlots.map((loc, index) => (
              <View key={index}>
                <TouchableOpacity
                  style={styles.locationItem}
                  onPress={() => navigation.navigate("SlotDetailScreen")}
                >
                  <Ionicons
                    name="location"
                    size={20}
                    color={AppColors.secondary}
                    style={styles.locationIcon}
                  />
                  <Text style={styles.locationText}>{loc}</Text>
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
    backgroundColor: AppColors.white,
  },
  scrollView: {
    flex: 1,
  },
  categoriesSection: {
    marginBottom: AppSizes.lg,
  },
  categoriesContainer: {
    paddingVertical: AppSizes.xl,
    paddingHorizontal: AppSizes.md,
  },
  categoryButton: {
    alignItems: "center",
    marginRight: AppSizes.lg,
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
    backgroundColor: "rgba(204, 250, 190, 0.90)",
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
    paddingHorizontal: AppSizes.sm,
  },
  locationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: AppSizes.md,
  },
  locationIcon: {
    marginRight: AppSizes.md,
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
    marginLeft: AppSizes.xxxl + 4,
  },
});
