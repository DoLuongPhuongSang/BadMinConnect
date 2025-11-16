import React from "react";
import { SafeAreaView, View, Text, FlatList, StyleSheet } from "react-native";
import { AppColors, AppSizes } from "../constants/theme";
import { Typography } from "../components/ui/Typography";

const NotificationsScreen = ({ route }) => {
  const { notifications } = route.params || [];

  return (
    <SafeAreaView style={styles.wrapper}>
      <View style={styles.header}>
        <Typography variant="heading2" style={styles.headerTitle}>
          Thông báo
        </Typography>
      </View>

      {/* FlatList hiển thị notifications */}
      <FlatList
        data={notifications}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.notificationItem}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        )}
        contentContainerStyle={notifications.length === 0 ? styles.emptyListContent : styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Chưa có thông báo nào</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: 'transparent' }, 
  header: {
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    paddingTop: 50, 
    backgroundColor: AppColors.primary,
  },
  headerTitle: {
    color: AppColors.white,
    textAlign: "center",
  },
  listContent: { padding: 16 },
  emptyListContent: { flexGrow: 1, justifyContent: "center", alignItems: "center" },
  notificationItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    borderRadius: 12,
    backgroundColor: "#f9f9f9",
    marginBottom: 10,
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
    color: AppColors.textPrimary,
  },
  body: {
    fontSize: 14,
    marginTop: 4,
    color: AppColors.textSecondary,
  },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", marginTop: 50 },
  emptyText: { color: AppColors.textSecondary, fontSize: 16 },
});

export default NotificationsScreen;
