import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
  Alert,
  RefreshControl,
  ActivityIndicator,
  Image,
  TextInput,
  ScrollView,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { AppColors, AppSizes, AppFonts, getTheme } from "../constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import groupService from "../services/groupService";
import chatService from "../services/chatService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { styles as authStyles } from "../styles/authStyles";
export default function GroupMembersScreen() {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { group } = route.params || {};
  const groupId = group?._id;

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserRole, setCurrentUserRole] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [creatingChat, setCreatingChat] = useState(false);

  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUserId) {
      fetchMembers();
    }
  }, [currentUserId]);

  const loadCurrentUser = async () => {
    try {
      const userJson = await AsyncStorage.getItem("user");
      if (userJson) {
        const user = JSON.parse(userJson);
        setCurrentUserId(user.id || user._id);
      }
    } catch (error) {
      console.error("Load current user error:", error);
    }
  };

  const fetchMembers = async () => {
    if (!groupId) return;

    try {
      if (!refreshing) setLoading(true);
      const response = await groupService.getGroupMembers(groupId);

      if (response.success) {
        setMembers(response.data || []);
        const currentMember = response.data.find(
          (m) => m._id === currentUserId
        );
        if (currentMember) {
          setCurrentUserRole(currentMember.role);
        }
      }
    } catch (error) {
      console.error("Fetch members error:", error);
      Alert.alert(t("common.error"), t("groupMembers.loadError"));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchMembers();
  };

  const handleKickMember = (userId, userName) => {
    Alert.alert(
      t("groupMembers.alerts.kickTitle"),
      t("groupMembers.alerts.kickMessage").replace("{userName}", userName),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("groupMembers.alerts.kickConfirm"),
          style: "destructive",
          onPress: async () => {
            try {
              const response = await groupService.kickMember(groupId, userId);
              if (response.success) {
                Alert.alert(
                  t("common.success"),
                  t("groupMembers.alerts.kickSuccess").replace("{userName}", userName)
                );
                fetchMembers();
              }
            } catch (error) {
              console.error("Kick member error:", error);
              Alert.alert(
                t("common.error"),
                error.response?.data?.message || t("groupMembers.alerts.kickError")
              );
            }
          },
        },
      ]
    );
  };

  const handlePromoteToAdmin = (userId, userName) => {
    Alert.alert(
      t("groupMembers.alerts.promoteTitle"),
      t("groupMembers.alerts.promoteMessage").replace("{userName}", userName),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("groupMembers.alerts.promoteConfirm"),
          onPress: async () => {
            try {
              const response = await groupService.promoteToAdmin(
                groupId,
                userId
              );
              if (response.success) {
                Alert.alert(
                  t("common.success"),
                  t("groupMembers.alerts.promoteSuccess").replace("{userName}", userName)
                );
                fetchMembers();
              }
            } catch (error) {
              console.error("Promote error:", error);
              Alert.alert(
                t("common.error"),
                error.response?.data?.message || t("groupMembers.alerts.promoteError")
              );
            }
          },
        },
      ]
    );
  };

  const handleDemoteFromAdmin = (userId, userName) => {
    Alert.alert(
      t("groupMembers.alerts.demoteTitle"),
      t("groupMembers.alerts.demoteMessage").replace("{userName}", userName),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("groupMembers.alerts.demoteConfirm"),
          style: "destructive",
          onPress: async () => {
            try {
              const response = await groupService.demoteFromAdmin(
                groupId,
                userId
              );
              if (response.success) {
                Alert.alert(
                  t("common.success"),
                  t("groupMembers.alerts.demoteSuccess").replace("{userName}", userName)
                );
                fetchMembers();
              }
            } catch (error) {
              console.error("Demote error:", error);
              Alert.alert(
                t("common.error"),
                error.response?.data?.message || t("groupMembers.alerts.demoteError")
              );
            }
          },
        },
      ]
    );
  };

  const handleChatPress = async (member) => {
    try {
      setCreatingChat(true);
      const response = await chatService.createConversation("personal", [
        member._id,
      ]);

      if (response.conversation) {
        navigation.navigate("ChatDetail", {
          conversationId: response.conversation._id,
          receiverId: member._id,
          receiverName: member.fullName || member.username,
          receiverAvatar: member.avatar,
        });
      }
    } catch (error) {
      console.error("Create conversation error:", error);
      Alert.alert(t("common.error"), t("groupMembers.alerts.chatError"));
    } finally {
      setCreatingChat(false);
    }
  };

  const getRoleBadge = (role) => {
    if (role === "owner") {
      return (
        <View style={[styles.badge, styles.ownerBadge]}>
          <Ionicons name="star" size={12} color="#FFF" />
          <Text style={styles.badgeText}>{t("groupMembers.badges.owner")}</Text>
        </View>
      );
    } else if (role === "admin") {
      return (
        <View style={[styles.badge, styles.adminBadge]}>
          <Ionicons name="shield-checkmark" size={12} color="#FFF" />
          <Text style={styles.badgeText}>{t("groupMembers.badges.admin")}</Text>
        </View>
      );
    }
    return null;
  };

  const filteredMembers = members
    .filter((m) => {
      const matchesSearch =
        !searchQuery ||
        m.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.username?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesFilter =
        selectedFilter === "all" ||
        (selectedFilter === "admin" &&
          (m.role === "owner" || m.role === "admin")) ||
        (selectedFilter === "member" && m.role === "member");

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      const roleOrder = { owner: 0, admin: 1, member: 2 };
      return roleOrder[a.role] - roleOrder[b.role];
    });

  const stats = {
    total: members.length,
    admins: members.filter((m) => m.role === "owner" || m.role === "admin")
      .length,
    members: members.filter((m) => m.role === "member").length,
  };

  const isOwner = currentUserRole === "owner";
  const isAdmin = currentUserRole === "admin" || isOwner;

  const renderMemberActions = (item) => {
    const isItemOwner = item.role === "owner";
    const isCurrentUser = item._id === currentUserId;

    if (isCurrentUser || !isAdmin || isItemOwner) {
      return null;
    }

    return (
      <View style={styles.actions}>
        {isOwner && item.role === "member" && (
          <TouchableOpacity
            style={[styles.actionButton, styles.promoteButton]}
            onPress={() =>
              handlePromoteToAdmin(item._id, item.fullName || item.username)
            }
          >
            <Ionicons name="arrow-up-circle" size={18} color="#4CAF50" />
            <Text style={styles.promoteText}>{t("groupMembers.actions.promote")}</Text>
          </TouchableOpacity>
        )}
        {isOwner && item.role === "admin" && (
          <TouchableOpacity
            style={[styles.actionButton, styles.demoteButton]}
            onPress={() =>
              handleDemoteFromAdmin(item._id, item.fullName || item.username)
            }
          >
            <Ionicons name="arrow-down-circle" size={18} color="#FF9800" />
            <Text style={styles.demoteText}>{t("groupMembers.actions.demote")}</Text>
          </TouchableOpacity>
        )}
        {(isAdmin && item.role === "member") ||
        (isOwner && item.role === "admin") ? (
          <TouchableOpacity
            style={[styles.actionButton, styles.kickButton]}
            onPress={() =>
              handleKickMember(item._id, item.fullName || item.username)
            }
          >
            <Ionicons name="person-remove" size={18} color="#F44336" />
            <Text style={styles.kickText}>{t("groupMembers.actions.kick")}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  const renderMember = ({ item }) => {
    const isCurrentUser = item._id === currentUserId;

    return (
      <View style={styles.memberCard}>
        <View style={styles.memberMain}>
          <Image
            source={{
              uri: item.avatar || "https://via.placeholder.com/50",
            }}
            style={styles.avatar}
          />

          <View style={styles.memberInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.memberName} numberOfLines={1}>
                {item.fullName || item.username}
              </Text>
              {isCurrentUser && <Text style={styles.youLabel}>{t("groupMembers.badges.you")}</Text>}
            </View>
            <Text style={styles.memberUsername} numberOfLines={1}>
              @{item.username}
            </Text>
            <View style={styles.metaRow}>
              {getRoleBadge(item.role)}
              {item.level && (
                <View style={styles.levelBadge}>
                  <Ionicons name="trophy-outline" size={11} color="#666" />
                  <Text style={styles.levelText}>{item.level}</Text>
                </View>
              )}
            </View>
          </View>

          {!isCurrentUser && (
            <TouchableOpacity
              style={styles.chatIconButton}
              onPress={() => handleChatPress(item)}
              activeOpacity={0.7}
            >
              <Ionicons
                name="chatbubble"
                size={22}
                color={AppColors.secondary}
              />
            </TouchableOpacity>
          )}
        </View>

        {renderMemberActions(item)}
      </View>
    );
  };

  const renderStats = () => (
    <View style={styles.statsContainer}>
      <View style={styles.statItem}>
        <Ionicons name="people" size={20} color="#5F8F3C" />
        <Text style={styles.statNumber}>{stats.total}</Text>
        <Text style={styles.statLabel}>{t("groupMembers.stats.total")}</Text>
      </View>
      <View style={styles.statDivider} />
      <View style={styles.statItem}>
        <Ionicons name="shield-checkmark" size={20} color="#2196F3" />
        <Text style={styles.statNumber}>{stats.admins}</Text>
        <Text style={styles.statLabel}>{t("groupMembers.stats.admins")}</Text>
      </View>
      <View style={styles.statDivider} />
      <View style={styles.statItem}>
        <Ionicons name="person" size={20} color="#999" />
        <Text style={styles.statNumber}>{stats.members}</Text>
        <Text style={styles.statLabel}>{t("groupMembers.stats.members")}</Text>
      </View>
    </View>
  );

  const renderFilterTabs = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.filterContainer}
      contentContainerStyle={styles.filterContent}
    >
      <TouchableOpacity
        style={[
          styles.filterTab,
          selectedFilter === "all" && styles.filterTabActive,
        ]}
        onPress={() => setSelectedFilter("all")}
      >
        <Text
          style={[
            styles.filterTabText,
            selectedFilter === "all" && styles.filterTabTextActive,
          ]}
        >
          {t("groupMembers.filters.all")} ({members.length})
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.filterTab,
          selectedFilter === "admin" && styles.filterTabActive,
        ]}
        onPress={() => setSelectedFilter("admin")}
      >
        <Ionicons
          name="shield-checkmark"
          size={14}
          color={
            selectedFilter === "admin" ? AppColors.white : AppColors.secondary
          }
          style={{ marginRight: 4 }}
        />
        <Text
          style={[
            styles.filterTabText,
            selectedFilter === "admin" && styles.filterTabTextActive,
          ]}
        >
          {t("groupMembers.filters.admin")} ({stats.admins})
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.filterTab,
          selectedFilter === "member" && styles.filterTabActive,
        ]}
        onPress={() => setSelectedFilter("member")}
      >
        <Ionicons
          name="person"
          size={14}
          color={
            selectedFilter === "member" ? AppColors.white : AppColors.secondary
          }
          style={{ marginRight: 4 }}
        />
        <Text
          style={[
            styles.filterTabText,
            selectedFilter === "member" && styles.filterTabTextActive,
          ]}
        >
          {t("groupMembers.filters.member")} ({stats.members})
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ImageBackground
          source={theme.backgroundImage1}
          style={authStyles.background}
          resizeMode="cover"
        >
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
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.title}>{t("groupMembers.title")}</Text>
            <View style={styles.backButton} />
          </LinearGradient>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={AppColors.secondary} />
            <Text style={styles.loadingText}>{t("groupMembers.loading")}</Text>
          </View>
        </ImageBackground>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={theme.backgroundImage1}
        style={authStyles.background}
        resizeMode="cover"
      >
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
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>{t("groupMembers.title")}</Text>
          <View style={styles.backButton} />
        </LinearGradient>

        {renderStats()}

        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color={AppColors.textSecondary}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder={t("groupMembers.search.placeholder")}
            placeholderTextColor={AppColors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery("")}
              style={styles.clearButton}
            >
              <Ionicons
                name="close-circle"
                size={20}
                color={AppColors.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>

        {renderFilterTabs()}

        <FlatList
          data={filteredMembers}
          keyExtractor={(item) => item._id}
          renderItem={renderMember}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[AppColors.secondary]}
              tintColor={AppColors.secondary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name={searchQuery ? "search-outline" : "people-outline"}
                size={64}
                color={AppColors.gray400}
              />
              <Text style={styles.emptyText}>
                {searchQuery
                  ? t("groupMembers.empty.search")
                  : t("groupMembers.empty.noMembers")}
              </Text>
              {searchQuery && (
                <Text style={styles.emptySubtext}>
                  {t("groupMembers.empty.searchSubtext")}
                </Text>
              )}
            </View>
          }
        />

        {creatingChat && (
          <View style={styles.creatingOverlay}>
            <ActivityIndicator size="large" color={AppColors.secondary} />
            <Text style={styles.creatingText}>{t("groupMembers.creating")}</Text>
          </View>
        )}
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  backgroundImage: {
    flex: 1,
  },
  header: {
    height: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    shadowColor: "#0D532B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
    flex: 1,
    textAlign: "center",
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "700",
    color: "#333",
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: "#E0E0E0",
    marginHorizontal: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#333",
    padding: 0,
  },
  clearButton: {
    padding: 4,
  },
  filterContainer: {
    marginTop: 12,
    marginBottom: 8,
    maxHeight: 40,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterTab: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: AppSizes.xs,
    paddingHorizontal: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderWidth: 1,
    borderColor: AppColors.gray300,
    marginRight: AppSizes.sm,
  },
  filterTabActive: {
    backgroundColor: AppColors.secondary,
    borderColor: AppColors.secondary,
  },
  filterTabText: {
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.semiBold,
    color: AppColors.secondary,
  },
  filterTabTextActive: {
    color: "#FFF",
  },
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  memberCard: {
    backgroundColor: "rgba(204, 250, 190, 0.90)",
    borderRadius: AppSizes.radiusLg,
    padding: AppSizes.md,
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: AppColors.secondary,
  },
  memberMain: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: "#5F8F3C",
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  chatIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(95, 143, 60, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  memberName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
    flex: 1,
  },
  youLabel: {
    fontSize: 12,
    color: "#5F8F3C",
    fontWeight: "600",
  },
  memberUsername: {
    fontSize: 13,
    color: "#666",
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  ownerBadge: {
    backgroundColor: "#FF9800",
  },
  adminBadge: {
    backgroundColor: "#2196F3",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFF",
  },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 10,
  },
  levelText: {
    fontSize: 11,
    color: "#666",
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  promoteButton: {
    backgroundColor: "rgba(76, 175, 80, 0.1)",
    borderWidth: 1,
    borderColor: "#4CAF50",
  },
  promoteText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4CAF50",
  },
  demoteButton: {
    backgroundColor: "rgba(255, 152, 0, 0.1)",
    borderWidth: 1,
    borderColor: "#FF9800",
  },
  demoteText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FF9800",
  },
  kickButton: {
    backgroundColor: "rgba(244, 67, 54, 0.1)",
    borderWidth: 1,
    borderColor: "#F44336",
  },
  kickText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#F44336",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#999",
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#BBB",
    marginTop: 4,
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
    marginTop: 12,
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },
});