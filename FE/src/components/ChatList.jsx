import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppColors, AppSizes, AppFonts } from "../constants/theme.js";
import { useConversations } from "../hooks/useChat";
import NewChatModal from "./NewChatModal";
import { useSelector } from "react-redux";
import { getTheme } from "../constants/theme";

const TABS = [
  { id: "all", label: "Tất cả" },
  { id: "personal", label: "Cá nhân" },
  { id: "group", label: "Nhóm" },
  { id: "court", label: "Sân" },
];

export default function ChatList({ onSelectChat }) {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const { conversations, loading, error, refetch } = useConversations();

  const getConversationName = (conv) => {
    if (conv.type !== "personal") return conv.name;
    const otherUser = conv.participants.find((p) => p._id !== conv.userId);
    return otherUser?.username || "Unknown";
  };

  const getLastMessageText = (conv) => {
    if (!conv.lastMessage) return "No messages yet";
    const msg = conv.lastMessage;
    if (msg.type === "court_share") return "Shared a court";
    return msg.content;
  };

  const getTimestamp = (date) => {
    if (!date) return "";
    const now = new Date();
    const msgDate = new Date(date);
    const diffMs = now - msgDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays === 1) return "Hôm qua";
    if (diffDays < 7) return `${diffDays} ngày`;

    return `${Math.floor(diffDays / 7)} tuần`;
  };

  const filteredChats = useMemo(() => {
    return conversations.filter((chat) => {
      const name = getConversationName(chat);
      const lastMsg = getLastMessageText(chat);
      const matchesSearch =
        name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lastMsg.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTab = activeTab === "all" || chat.type === activeTab;
      return matchesSearch && matchesTab;
    });
  }, [conversations, searchQuery, activeTab]);

  const renderChatItem = ({ item }) => {
    const name = getConversationName(item);
    const lastMessage = getLastMessageText(item);
    const timestamp = getTimestamp(item.updatedAt);

    return (
      <TouchableOpacity
        style={styles.chatItem}
        onPress={() =>
          onSelectChat({
            id: item._id,
            name,
            avatar: item.avatar,
            type: item.type,
            participants: item.participants,
            groupData: item.groupId, // Pass populated group data
          })
        }
        activeOpacity={0.7}
      >
        <Image
          source={
            item.avatar
              ? { uri: item.avatar }
              : require("../images/App_Logo.png")
          }
          style={styles.chatAvatar}
        />

        <View style={styles.chatContent}>
          <View style={styles.chatHeader}>
            <Text style={[styles.chatName, { color: theme.textPrimary }]} numberOfLines={1}>
              {name}
            </Text>
            {item.type !== "personal" && (
              <View style={styles.chatTypeBadge}>
                <Text style={styles.chatTypeText}>
                  {item.type === "group" ? "Nhóm" : "Sân"}
                </Text>
              </View>
            )}
          </View>
          <Text style={[styles.chatMessage, { color: theme.textSecondary }]} numberOfLines={1}>
            {lastMessage}
          </Text>
        </View>
        <View style={styles.chatMeta}>
          <Text style={styles.chatTime}>{timestamp}</Text>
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
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="chatbubbles-outline"
        size={64}
        color={AppColors.gray400}
      />
      <Text
        style={[
          styles.emptyText,
          { color: theme.textPrimary },
        ]}
      >
        Không tìm thấy cuộc trò chuyện
      </Text>

      <Text
        style={[
          styles.emptySubtext,
          { color: theme.textSecondary },
        ]}
      >
        Hãy thử tìm kiếm với từ khóa khác
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Tin nhắn</Text>

          <TouchableOpacity
            style={styles.newChatButton}
            onPress={() => setShowNewChatModal(true)}
          >
            <Ionicons name="add-circle" size={32} color={AppColors.white} />
          </TouchableOpacity>
        </View>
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
      {loading && conversations.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item._id}
          renderItem={renderChatItem}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={
            filteredChats.length === 0 && styles.emptyListContent
          }
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refetch}
              colors={[AppColors.primary]}
            />
          }
        />
      )}
      <NewChatModal
        visible={showNewChatModal}
        onClose={() => setShowNewChatModal(false)}
        onChatCreated={(chat) => {
          setShowNewChatModal(false);

          refetch();

          onSelectChat(chat);
        }}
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
  headerTop: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    marginBottom: AppSizes.md,
  },

  headerTitle: {
    color: AppColors.textWhite,

    fontSize: AppFonts.xxl,

    fontWeight: AppFonts.bold,
  },

  newChatButton: {
    padding: 4,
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
