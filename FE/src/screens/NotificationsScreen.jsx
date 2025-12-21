import React, { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { AppColors, AppSizes, getTheme } from "../constants/theme";
import { notificationService } from "../services/notificationService";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import Ionicons from 'react-native-vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';

const NotificationsScreen = () => {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchNotifications = useCallback(async (pageNum = 1, isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (pageNum === 1) {
        setLoading(true);
      }

      const response = await notificationService.getNotifications(pageNum, 20);
      
      if (pageNum === 1) {
        setNotifications(response.notifications || []);
      } else {
        setNotifications((prev) => [...prev, ...(response.notifications || [])]);
      }

      setHasMore(response.pagination?.hasMore || false);
      setPage(pageNum);
    } catch (error) {
      console.error("Fetch notifications error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications(1);
  }, [fetchNotifications]);

  const handleRefresh = useCallback(() => {
    fetchNotifications(1, true);
  }, [fetchNotifications]);

  const handleLoadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchNotifications(page + 1);
    }
  }, [loading, hasMore, page, fetchNotifications]);

  const handleNotificationPress = async (notification) => {
    // Mark as read if not already read
    if (!notification.read) {
      try {
        await notificationService.markAsRead(notification._id);
        setNotifications((prev) =>
          prev.map((item) =>
            item._id === notification._id
              ? { ...item, read: true, readAt: new Date() }
              : item
          )
        );
      } catch (error) {
        console.error("Mark as read error:", error);
      }
    }

    // Navigate to chat if type is chat
    if (notification.type === "chat" && notification.data?.conversationId) {
      navigation.navigate("ChatScreen", {
        selectedChat: {
          id: notification.data.conversationId,
          name: notification.title,
        },
      });
    }
  };

  const renderNotificationItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={[
          styles.notificationItem,
          !item.read && styles.unreadNotification,
        ]}
        onPress={() => handleNotificationPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.notificationContent}>
          <Text style={[styles.title, !item.read && styles.unreadTitle]}>
            {item.title}
          </Text>
          <Text style={styles.body}>{item.body}</Text>
          {item.createdAt && (
            <Text style={styles.timestamp}>
              {new Date(item.createdAt).toLocaleString("vi-VN")}
            </Text>
          )}
        </View>
        {!item.read && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      <LinearGradient
        colors={["#C9FF94", "#7CB342", "#2D6A4F"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={AppColors.white} />
        </TouchableOpacity>
        <Text style={styles.headertitle}>{t("notifications.title")}</Text>
        <View style={styles.backButton} />
      </LinearGradient>
      {loading && page === 1 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.primary} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item._id || item.id || Math.random().toString()}
          renderItem={renderNotificationItem}
          contentContainerStyle={
            notifications.length === 0 ? styles.emptyListContent : styles.listContent
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>{t("notifications.empty")}</Text>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[AppColors.primary]}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            hasMore && page > 1 ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={AppColors.primary} />
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "transparent",
  },
  header: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    shadowColor: '#0D532B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headertitle: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.white,
    flex: 1,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 16,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    borderRadius: 12,
    backgroundColor: "#f9f9f9",
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  unreadNotification: {
    backgroundColor: "#e3f2fd",
    borderLeftWidth: 4,
    borderLeftColor: AppColors.primary,
  },
  notificationContent: {
    flex: 1,
  },
  title: {
    fontWeight: "600",
    fontSize: 16,
    color: AppColors.textPrimary,
    marginBottom: 4,
  },
  unreadTitle: {
    fontWeight: "bold",
  },
  body: {
    fontSize: 14,
    color: AppColors.textSecondary,
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: AppColors.textSecondary,
    opacity: 0.7,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: AppColors.primary,
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  emptyText: {
    color: AppColors.textSecondary,
    fontSize: 16,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: "center",
  },
});

export default NotificationsScreen;
