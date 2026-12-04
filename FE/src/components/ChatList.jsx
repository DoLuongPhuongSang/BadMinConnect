import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppColors, AppSizes, AppFonts } from "../constants/theme";
import { useConversations } from "../hooks/useChat";
import NewChatModal from "./NewChatModal";
import { useSelector } from "react-redux";
import { getTheme } from "../constants/theme";
import { AppCard, AppAvatar } from "./ui";
import { ChatTabs } from "./chat";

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
    if (!conv.lastMessage) return "Chưa có tin nhắn";
    const msg = conv.lastMessage;
    if (msg.type === "court_share") return "Đã chia sẻ sân";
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

    if (diffMins < 1) return "Vừa xong";
    if (diffMins < 60) return `${diffMins} phút`;
    if (diffHours < 24) return `${diffHours} giờ`;
    if (diffDays === 1) return "Hôm qua";
    if (diffDays < 7) return `${diffDays} ngày`;

    return `${Math.floor(diffDays / 7)} tuần`;
  };

  const getCounts = () => {
    return {
      all: conversations.length,
      personal: conversations.filter((c) => c.type === "personal").length,
      group: conversations.filter((c) => c.type === "group").length,
      court: conversations.filter((c) => c.type === "court").length,
    };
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
    const hasUnread = item.unreadCount > 0;

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.cardTouchable}
          onPress={() =>
            onSelectChat({
              id: item._id,
              name,
              avatar: item.avatar,
              type: item.type,
              participants: item.participants,
              groupData: item.groupId,
            })
          }
          activeOpacity={0.7}
        >
          <AppAvatar
            source={item.avatar ? { uri: item.avatar } : null}
            name={name}
            size="medium"
            showOnlineIndicator={item.type === "personal"}
            isOnline={item.isOnline}
          />
          <View style={styles.chatContent}>
            <View style={styles.chatHeader}>
              <Text
                style={[
                  styles.chatName,
                  { fontWeight: hasUnread ? AppFonts.bold : AppFonts.medium },
                ]}
                numberOfLines={1}
              >
                {name}
              </Text>
              <Text style={styles.timestamp}>{timestamp}</Text>
            </View>
            <View style={styles.messageRow}>
              <Text
                style={[
                  styles.lastMessage,
                  { fontWeight: hasUnread ? AppFonts.medium : AppFonts.regular },
                ]}
                numberOfLines={1}
              >
                {lastMessage}
              </Text>
              {hasUnread && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{item.unreadCount}</Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#C9FF94", "#7CB342", "#2D6A4F"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.backButton} />
        <Text style={styles.title}>Tin nhắn</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setShowNewChatModal(true)}
        >
          <Ionicons name="add-circle" size={28} color={AppColors.white} />
        </TouchableOpacity>
      </LinearGradient>

      <ChatTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={getCounts()}
      />

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={AppColors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm cuộc trò chuyện..."
          placeholderTextColor={AppColors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color={AppColors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredChats}
        keyExtractor={(item) => item._id}
        renderItem={renderChatItem}
        contentContainerStyle={filteredChats.length === 0 ? styles.listEmpty : styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refetch}
            colors={[AppColors.secondary]}
            tintColor={AppColors.secondary}
          />
        }
        ItemSeparatorComponent={() => <View style={{ height: AppSizes.xs }} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubbles-outline" size={64} color={AppColors.gray400} />
            <Text style={styles.emptyText}>
              {searchQuery ? "Không tìm thấy cuộc trò chuyện" : "Chưa có cuộc trò chuyện nào"}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery ? "Thử tìm kiếm với từ khóa khác" : "Bắt đầu trò chuyện với bạn bè của bạn"}
            </Text>
          </View>
        }
      />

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
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  list: {
    padding: AppSizes.lg,
    paddingBottom: AppSizes.xxl * 3,
  },
  listEmpty: {
    flex: 1,
    paddingBottom: AppSizes.xxl * 3,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginHorizontal: AppSizes.lg,
    marginBottom: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    paddingHorizontal: AppSizes.md,
    paddingVertical: AppSizes.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: AppSizes.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    padding: 0,
  },
  clearButton: {
    padding: 4,
    marginLeft: AppSizes.xs,
  },
  card: {
    backgroundColor: AppColors.white,
    borderRadius: AppSizes.radiusLg,
    padding: AppSizes.md,
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: AppColors.gray200,
  },
  cardTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatContent: {
    flex: 1,
    marginLeft: AppSizes.md,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: AppSizes.xs,
  },
  chatName: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    flex: 1,
  },
  timestamp: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginLeft: AppSizes.sm,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastMessage: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    flex: 1,
  },
  unreadBadge: {
    backgroundColor: AppColors.secondary,
    minWidth: 20,
    height: 20,
    borderRadius: AppSizes.radiusFull,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: AppSizes.sm,
    paddingHorizontal: AppSizes.xs,
  },
  unreadText: {
    color: AppColors.white,
    fontSize: AppFonts.xs,
    fontWeight: AppFonts.bold,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: AppSizes.xl,
  },
  emptyText: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginTop: AppSizes.lg,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginTop: AppSizes.sm,
    textAlign: 'center',
  },
});
