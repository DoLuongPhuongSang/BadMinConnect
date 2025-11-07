import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppColors, AppSizes, AppFonts } from "../constants/theme.js";
import { conversations } from "../data/conversations";

const TABS = [
  { id: "all", label: "Tất cả" },
  { id: "personal", label: "Cá nhân" },
  { id: "group", label: "Nhóm" },
  { id: "court", label: "Sân" },
];

export default function ChatList({ onSelectChat }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const filteredChats = conversations.filter((chat) => {
    const matchesSearch =
      chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "all" || chat.type === activeTab;
    return matchesSearch && matchesTab;
  });

  const renderChatItem = ({ item }) => (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() => onSelectChat(item)}
      activeOpacity={0.7}
    >
      <Image source={item.avatar} style={styles.chatAvatar} />

      <View style={styles.chatContent}>
        <View style={styles.chatHeader}>
          <Text style={styles.chatName} numberOfLines={1}>
            {item.name}
          </Text>
          {item.type !== "personal" && (
            <View style={styles.chatTypeBadge}>
              <Text style={styles.chatTypeText}>
                {item.type === "group" ? "Nhóm" : "Sân"}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.chatMessage} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>

      <View style={styles.chatMeta}>
        <Text style={styles.chatTime}>{item.timestamp}</Text>
        {item.unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>
              {item.unreadCount > 99 ? "99+" : item.unreadCount}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="chatbubbles-outline"
        size={64}
        color={AppColors.gray400}
      />
      <Text style={styles.emptyText}>Không tìm thấy cuộc trò chuyện</Text>
      <Text style={styles.emptySubtext}>Hãy thử tìm kiếm với từ khóa khác</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tin nhắn</Text>
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={AppSizes.iconSm}
            color={AppColors.gray500}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm cuộc trò chuyện..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={AppColors.gray500}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons
                name="close-circle"
                size={AppSizes.iconSm}
                color={AppColors.gray500}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <View style={styles.tabsWrapper}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tabButton,
                activeTab === tab.id && styles.tabButtonActive,
              ]}
              onPress={() => setActiveTab(tab.id)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab.id && styles.tabTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Chat List */}
      <FlatList
        data={filteredChats}
        keyExtractor={(item) => item.id}
        renderItem={renderChatItem}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={
          filteredChats.length === 0 && styles.emptyListContent
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.backgroundWhite,
  },

  // Header Styles
  header: {
    backgroundColor: AppColors.primary,
    paddingTop: 50,
    paddingBottom: AppSizes.lg,
    paddingHorizontal: AppSizes.lg,
  },
  headerTitle: {
    color: AppColors.textWhite,
    fontSize: AppFonts.xxl,
    fontWeight: AppFonts.bold,
    marginBottom: AppSizes.md,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AppColors.white,
    borderRadius: AppSizes.radiusMd,
    paddingHorizontal: AppSizes.md,
    height: 44,
  },
  searchIcon: {
    marginRight: AppSizes.sm,
  },
  searchInput: {
    flex: 1,
    color: AppColors.textPrimary,
    fontSize: AppFonts.md,
  },

  // Tabs Styles
  tabsContainer: {
    backgroundColor: AppColors.accent,
    paddingVertical: AppSizes.sm,
    paddingHorizontal: AppSizes.lg,
  },
  tabsWrapper: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: AppColors.gray200,
    borderRadius: 50,
    padding: 4,
  },
  tabButton: {
    paddingVertical: AppSizes.sm,
    paddingHorizontal: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    minWidth: 70,
    alignItems: "center",
  },
  tabButtonActive: {
    backgroundColor: AppColors.primary,
  },
  tabText: {
    color: AppColors.primary,
    fontWeight: AppFonts.medium,
    fontSize: AppFonts.sm,
  },
  tabTextActive: {
    color: AppColors.textWhite,
    fontWeight: AppFonts.semiBold,
  },

  // Chat Item Styles
  chatItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    backgroundColor: "transparent",
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  chatAvatar: {
    width: AppSizes.avatarMd,
    height: AppSizes.avatarMd,
    borderRadius: AppSizes.avatarMd / 2,
    marginRight: AppSizes.md,
  },
  chatContent: {
    flex: 1,
    marginRight: AppSizes.sm,
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  chatName: {
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    fontSize: AppFonts.md,
    flex: 1,
  },
  chatTypeBadge: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: AppSizes.sm,
    paddingVertical: 2,
    borderRadius: AppSizes.radiusSm,
    marginLeft: AppSizes.sm,
  },
  chatTypeText: {
    color: AppColors.textWhite,
    fontSize: AppFonts.xs,
    fontWeight: AppFonts.medium,
  },
  chatMessage: {
    color: AppColors.textSecondary,
    fontSize: AppFonts.sm,
  },

  // Meta Styles
  chatMeta: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    minHeight: AppSizes.avatarMd,
  },
  chatTime: {
    color: AppColors.gray500,
    fontSize: AppFonts.xs,
    marginBottom: AppSizes.xs,
  },
  unreadBadge: {
    backgroundColor: AppColors.badgeRed,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  unreadText: {
    color: AppColors.textWhite,
    fontSize: AppFonts.xs,
    fontWeight: AppFonts.semiBold,
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  emptyText: {
    color: AppColors.textPrimary,
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    marginTop: AppSizes.lg,
  },
  emptySubtext: {
    color: AppColors.textSecondary,
    fontSize: AppFonts.sm,
    marginTop: AppSizes.xs,
  },
});
