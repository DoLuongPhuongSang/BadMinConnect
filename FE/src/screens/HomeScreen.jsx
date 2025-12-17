import React, { useEffect, useState, useCallback } from "react";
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
import { AppColors } from "../constants/theme";
import AppHeader from "../components/AppHeader";
import Toast from "react-native-toast-message";
import socketService from "../services/socketService";
import { notificationService } from "../services/notificationService";
import { useTranslation } from "react-i18next";

const HomeScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const [unreadCount, setUnreadCount] = useState(0);

  // -----------------------------
  // Fetch unread count on mount
  // -----------------------------
  const fetchUnreadCount = useCallback(async () => {
    try {
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error("Fetch unread count error:", error);
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount]);

  // -----------------------------
  // Socket.io realtime notification - sử dụng socketService tập trung
  // -----------------------------
  useEffect(() => {
    let unsubscribeNotification = null;

    const setupSocket = async () => {
      try {
        // Đảm bảo socket đã kết nối
        await socketService.connect();

        // Lắng nghe notification event
        unsubscribeNotification = notificationService.setupNotificationListener(
          (data) => {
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
            // Cập nhật unread count
            fetchUnreadCount();
          }
        );
      } catch (error) {
        console.error("Setup socket notification error:", error);
      }
    };

    setupSocket();

    // Cleanup
    return () => {
      if (unsubscribeNotification) {
        unsubscribeNotification();
      }
    };
  }, [fetchUnreadCount]);

  // -----------------------------
  // Dữ liệu mẫu
  // -----------------------------
  const categories = [
    { id: 1, title: t("home.categories.walkinSlots"), color: "#E8FF38", borderColor: "#DEDE32" },
    { id: 2, title: t("home.categories.courts"), color: "#7EFF4F", borderColor: "#00A71F" },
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
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <AppHeader
        title={t("home.title")}
        unread={unreadCount}
        onPressNotifications={() => {
          navigation.navigate("NotificationsScreen");
          // Refresh unread count after navigating back
          setTimeout(() => {
            fetchUnreadCount();
          }, 500);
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
              <Text style={styles.categoryText}>{category.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Nearby Slots */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("home.sections.nearbySlots")}</Text>
          <View style={styles.locationList}>
            {nearbySlots.map((loc, index) => (
              <View key={index}>
                <TouchableOpacity
                  style={styles.locationItem}
                  onPress={() => navigation.navigate("SlotDetail")}
                >
                  <Image
                    source={{ uri: "https://placehold.co/20x20" }}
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
                  onPress={() => navigation.navigate("SlotDetail")}
                >
                  <Image
                    source={{ uri: "https://placehold.co/20x20" }}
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

      {/* Quick access to Courts list for testing */}
      <View
        style={{
          padding: 12,
          borderTopWidth: 1,
          borderColor: "#EEE",
          backgroundColor: AppColors.white,
        }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: AppColors.primary,
            padding: 12,
            borderRadius: 10,
            alignItems: "center",
          }}
          onPress={() => navigation.navigate("CourtList")}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>
            {t("home.buttons.courtsList")}
          </Text>
        </TouchableOpacity>
      </View>
      <View
        style={{
          padding: 12,
          borderTopWidth: 1,
          borderColor: "#EEE",
          backgroundColor: AppColors.white,
        }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: AppColors.primary,
            padding: 12,
            borderRadius: 10,
            alignItems: "center",
          }}
          onPress={() => navigation.navigate("GroupListScreen")}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>
            {t("home.buttons.groupsList")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Toast */}
      <Toast />
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.white },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: AppColors.secondaryLight,
  },
  logo: { width: 61, height: 61, marginRight: 10 },
  searchContainer: { flex: 1, marginHorizontal: 10 },
  searchInput: {
    height: 40,
    backgroundColor: AppColors.white,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#B5B5B5",
    paddingHorizontal: 15,
    fontSize: 13,
    color: "#BABABA",
  },
  headerIcon: { width: 30, height: 30 },
  badge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "red",
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  scrollView: { flex: 1 },
  categoriesContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  categoryButton: { alignItems: "center" },
  categoryCircle: {
    width: 85,
    height: 85,
    borderRadius: 42.5,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.85,
  },
  categoryIcon: { width: 50, height: 50 },
  categoryText: {
    marginTop: 10,
    fontSize: 11,
    fontWeight: "900",
    color: AppColors.textPrimary,
    textAlign: "center",
  },
  section: {
    marginHorizontal: 17,
    marginBottom: 20,
    backgroundColor: AppColors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.black,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "900",
    color: AppColors.textPrimary,
    marginBottom: 10,
  },
  locationList: { paddingHorizontal: 10 },
  locationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  locationIcon: { width: 20, height: 20, marginRight: 15 },
  locationText: {
    flex: 1,
    fontSize: 11,
    fontWeight: "900",
    color: AppColors.textPrimary,
    lineHeight: 14,
  },
  separator: { height: 1, backgroundColor: AppColors.black, marginLeft: 35 },
});
