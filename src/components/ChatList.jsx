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
import { s } from "react-native-size-matters";
import { AppColors } from "../styles/colors";
import { conversations } from "../data/conversations";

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

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tin nhắn</Text>
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={18}
            color={AppColors.primary}
            style={{ marginRight: 6 }}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm cuộc trò chuyện..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#5F8F3C"
          />
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <View
          style={{
            width: "90%",
            flexDirection: "row",
            justifyContent: "space-around",
            backgroundColor: "#F0F0F0",
            borderRadius: 16,
          }}
        >
          {["all", "personal", "group", "court"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabButton,
                activeTab === tab && styles.tabButtonActive,
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.tabTextActive,
                ]}
              >
                {tab === "all"
                  ? "Tất cả"
                  : tab === "personal"
                  ? "Cá nhân"
                  : tab === "group"
                  ? "Nhóm"
                  : "Sân"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Chat List */}
      {filteredChats.length > 0 ? (
        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.chatItem}
              onPress={() => onSelectChat(item)}
            >
              <View style={styles.chatContent}>
                <Image source={item.avatar} style={styles.chatAvatar} />
                <View style={{ flex: 1 }}>
                  <View style={{ flex: 1, flexDirection: "row" }}>
                    <Text style={styles.chatName}>{item.name}</Text>
                    <Text style={styles.chatType}>{item.type}</Text>
                  </View>
                  <Text style={styles.chatMessage} numberOfLines={1}>
                    {item.lastMessage}
                  </Text>
                </View>
                <View
                  styles={{
                    alignItems: "flex-end",
                    flexDirection: "column",
                    gap: 4,
                  }}
                >
                  <Text style={styles.chatTime}>{item.timestamp}</Text>
                  {item.unreadCount > 0 ? (
                    <Text
                      style={{
                        width: 24,
                        height: 24,
                        color: "#FFF",
                        alignItems: "center",
                        textAlign: "center",
                        justifyContent: "center",
                        fontSize: s(12),
                        alignSelf: "flex-end",
                        backgroundColor: "#004528",
                        borderRadius: 12,
                      }}
                    >
                      {item.unreadCount}
                    </Text>
                  ) : null}
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubbles-outline" size={48} color="#B2F781" />
          <Text style={{ color: "#5F8F3C", marginTop: 8 }}>
            Không tìm thấy cuộc trò chuyện
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "transparent" },
  header: {
    backgroundColor: "#004528",
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerTitle: { color: "#fff", fontSize: s(18), fontWeight: "bold" },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginTop: 8,
  },
  searchInput: { flex: 1, color: "#004528", height: 40 },
  tabsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#CCFABE",
    paddingVertical: 8,
  },
  tabButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  tabButtonActive: {
    backgroundColor: "#004528",
  },
  tabText: {
    color: "#004528",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#fff",
  },
  chatItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  chatContent: {
    flex: 1,
    flexDirection: "row",
    marginRight: 8,
    borderColor: "#0045283b",
    borderBottomWidth: 1,
    padding: 4,
  },
  chatAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 4,
    marginRight: 12,
  },
  chatName: { fontWeight: "bold", color: "#004528" },
  chatType: {
    backgroundColor: "#004528",
    marginLeft: 16,
    fontSize: s(12),
    color: "#FFF",
    paddingHorizontal: 9,
    paddingVertical: 1,
    borderRadius: 8,
  },
  chatMessage: { color: "#555", fontSize: s(13), marginTop: 2 },
  chatTime: { color: "#888", fontSize: s(11) },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingVertical: 12,
    backgroundColor: "#fff",
  },
});
