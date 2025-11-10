import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { AppColors, AppSizes, AppFonts } from "../constants/theme.js";

import chatService from "../services/chatService";

export default function NewChatModal({ visible, onClose, onChatCreated }) {
  const [searchQuery, setSearchQuery] = useState("");

  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(false);

  const [creating, setCreating] = useState(false);

  const handleSearch = async (query) => {
    setSearchQuery(query);

    if (query.length < 2) {
      setUsers([]);

      return;
    }

    try {
      setLoading(true);

      const response = await chatService.searchUsers(query);

      setUsers(response.users || []);
    } catch (error) {
      console.error("Search users error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChat = async (user) => {
    try {
      setCreating(true);

      const response = await chatService.createConversation("personal", [
        user._id,
      ]);

      if (response.conversation) {
        onChatCreated({
          id: response.conversation._id,

          name: user.username,

          type: "personal",

          participants: response.conversation.participants,
        });
      }

      setSearchQuery("");

      setUsers([]);

      onClose();
    } catch (error) {
      console.error("Create conversation error:", error);
    } finally {
      setCreating(false);
    }
  };

  const renderUser = ({ item }) => (
    <TouchableOpacity
      style={styles.userItem}
      onPress={() => handleCreateChat(item)}
      disabled={creating}
    >
      <View style={styles.userAvatar}>
        <Ionicons name="person" size={24} color={AppColors.white} />
      </View>

      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.username}</Text>

        <Text style={styles.userEmail}>{item.email}</Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color={AppColors.gray500} />
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Tin nhắn mới</Text>

            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={AppColors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={AppColors.gray500} />

            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm theo tên hoặc email..."
              value={searchQuery}
              onChangeText={handleSearch}
              autoFocus
            />
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={AppColors.primary} />
            </View>
          ) : (
            <FlatList
              data={users}
              renderItem={renderUser}
              keyExtractor={(item) => item._id}
              ListEmptyComponent={
                searchQuery.length >= 2 ? (
                  <View style={styles.emptyContainer}>
                    <Ionicons
                      name="search-outline"
                      size={48}
                      color={AppColors.gray400}
                    />

                    <Text style={styles.emptyText}>
                      Không tìm thấy người dùng
                    </Text>
                  </View>
                ) : (
                  <View style={styles.emptyContainer}>
                    <Ionicons
                      name="people-outline"
                      size={48}
                      color={AppColors.gray400}
                    />

                    <Text style={styles.emptyText}>
                      Nhập tên hoặc email để tìm kiếm
                    </Text>
                  </View>
                )
              }
            />
          )}

          {creating && (
            <View style={styles.creatingOverlay}>
              <ActivityIndicator size="large" color={AppColors.primary} />

              <Text style={styles.creatingText}>
                Đang tạo cuộc trò chuyện...
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,

    backgroundColor: "rgba(0, 0, 0, 0.5)",

    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: AppColors.white,

    borderTopLeftRadius: 20,

    borderTopRightRadius: 20,

    height: "80%",
  },

  header: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    paddingHorizontal: AppSizes.lg,

    paddingVertical: AppSizes.md,

    borderBottomWidth: 1,

    borderBottomColor: AppColors.border,
  },

  headerTitle: {
    fontSize: AppFonts.xl,

    fontWeight: AppFonts.bold,

    color: AppColors.textPrimary,
  },

  closeButton: {
    padding: 4,
  },

  searchContainer: {
    flexDirection: "row",

    alignItems: "center",

    backgroundColor: AppColors.gray100,

    margin: AppSizes.lg,

    paddingHorizontal: AppSizes.md,

    borderRadius: AppSizes.radiusMd,

    height: 44,
  },

  searchInput: {
    flex: 1,

    marginLeft: AppSizes.sm,

    fontSize: AppFonts.md,

    color: AppColors.textPrimary,
  },

  userItem: {
    flexDirection: "row",

    alignItems: "center",

    paddingHorizontal: AppSizes.lg,

    paddingVertical: AppSizes.md,

    borderBottomWidth: 1,

    borderBottomColor: AppColors.border,
  },

  userAvatar: {
    width: 50,

    height: 50,

    borderRadius: 25,

    backgroundColor: AppColors.primary,

    justifyContent: "center",

    alignItems: "center",

    marginRight: AppSizes.md,
  },

  userInfo: {
    flex: 1,
  },

  userName: {
    fontSize: AppFonts.md,

    fontWeight: AppFonts.semiBold,

    color: AppColors.textPrimary,

    marginBottom: 4,
  },

  userEmail: {
    fontSize: AppFonts.sm,

    color: AppColors.textSecondary,
  },

  loadingContainer: {
    flex: 1,

    justifyContent: "center",

    alignItems: "center",
  },

  emptyContainer: {
    flex: 1,

    justifyContent: "center",

    alignItems: "center",

    paddingVertical: 60,
  },

  emptyText: {
    fontSize: AppFonts.md,

    color: AppColors.textSecondary,

    marginTop: AppSizes.md,
  },

  creatingOverlay: {
    position: "absolute",

    top: 0,

    left: 0,

    right: 0,

    bottom: 0,

    backgroundColor: "rgba(255, 255, 255, 0.9)",

    justifyContent: "center",

    alignItems: "center",
  },

  creatingText: {
    marginTop: AppSizes.md,

    fontSize: AppFonts.md,

    color: AppColors.textPrimary,
  },
});
