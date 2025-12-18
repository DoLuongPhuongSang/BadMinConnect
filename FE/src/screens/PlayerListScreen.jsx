import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  FlatList,
  View,
  Image,
  TouchableOpacity,
  Linking,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Typography } from "../components/ui/Typography";
import { AppSizes, AppColors } from "../constants/theme";
import userService from "../services/userService";
import chatService from "../services/chatService";
import { useTranslation } from "react-i18next";

const PlayerItem = ({ item, onPress, onChatPress, t }) => (
  <View style={styles.playerItem}>
    <TouchableOpacity
      onPress={() => onPress(item)}
      style={{ flexDirection: "row", flex: 1, alignItems: "center" }}
    >
      {item.avatar ? (
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.avatarPlaceholder]}>
          <Ionicons name="person" size={32} color={AppColors.white} />
        </View>
      )}
      <View style={styles.playerInfo}>
        <Typography variant="heading3" style={styles.name}>
          {item.username}
        </Typography>
        <Typography variant="placeholder" style={styles.area}>
          {item.area || t("playerList.level.unknown")}
        </Typography>
        <View style={styles.levelRatingRow}>
          <Typography variant="mediumText" style={styles.level}>
            {item.level || t("playerList.level.unranked")}
          </Typography>
          {item.rating && (
            <Typography variant="smallText" style={styles.rating}>
              ⭐ {item.rating.toFixed(1)}
            </Typography>
          )}
        </View>
      </View>
    </TouchableOpacity>

    <View style={styles.actionIcons}>
      {item.phone && (
        <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phone}`)}>
          <Ionicons
            name="call"
            size={AppSizes.iconLg}
            color={AppColors.primary}
          />
        </TouchableOpacity>
      )}
      <TouchableOpacity
        onPress={() => onChatPress(item)}
        style={{ marginLeft: AppSizes.sm }}
      >
        <Ionicons
          name="chatbubble"
          size={AppSizes.iconLg}
          color={AppColors.primary}
        />
      </TouchableOpacity>
    </View>
  </View>
);

const PlayerListScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchPlayers();
  }, []);

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      if (searchQuery.length >= 2 || searchQuery.length === 0) {
        fetchPlayers();
      }
    }, 500);

    return () => clearTimeout(delaySearch);
  }, [searchQuery]);

  const fetchPlayers = async () => {
    try {
      setLoading(true);
      const response = await userService.getPlayers({
        search: searchQuery,
      });
      setPlayers(response.players || []);
    } catch (error) {
      console.error("Fetch players error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchPlayers();
    setRefreshing(false);
  };

  const handlePlayerPress = (player) => {
    console.log("Player pressed:", player);
  };

  const handleChatPress = async (player) => {
    try {
      setCreating(true);
      const response = await chatService.createConversation("personal", [
        player._id,
      ]);

      if (response.conversation) {
        navigation.navigate("Chat", {
          selectedChat: {
            id: response.conversation._id,
            name: player.username,
            type: "personal",
            participants: response.conversation.participants,
          },
        });
      }
      setCreating(false);
    } catch (error) {
      console.error("Create conversation error:", error);
    } finally {
      setCreating(false);
    }
  };

  const renderEmptyState = () => {
    if (loading) return null;

    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="people-outline" size={64} color={AppColors.gray400} />
        <Typography variant="heading3" style={styles.emptyText}>
          {searchQuery ? t("playerList.empty.search") : t("playerList.empty.noPlayers")}
        </Typography>
        <Typography variant="placeholder" style={styles.emptySubtext}>
          {searchQuery
            ? t("playerList.empty.searchSubtext")
            : t("playerList.empty.noPlayersSubtext")}
        </Typography>
      </View>
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Typography variant="heading2" style={styles.headerTitle}>
          {t("playerList.title")}
        </Typography>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={AppColors.gray500} />
        <TextInput
          style={styles.searchInput}
          placeholder={t("playerList.search.placeholder")}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={AppColors.gray500}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={20} color={AppColors.gray500} />
          </TouchableOpacity>
        )}
      </View>

      {loading && players.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.primary} />
        </View>
      ) : (
        <FlatList
          data={players}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <PlayerItem
              item={item}
              onPress={handlePlayerPress}
              onChatPress={handleChatPress}
              t={t}
            />
          )}
          contentContainerStyle={
            players.length === 0 ? styles.emptyListContent : styles.container
          }
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[AppColors.primary]}
            />
          }
        />
      )}

      {creating && (
        <View style={styles.creatingOverlay}>
          <ActivityIndicator size="large" color={AppColors.primary} />
          <Typography variant="mediumText" style={styles.creatingText}>
            {t("playerList.creating")}
          </Typography>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: AppColors.backgroundWhite },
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AppColors.gray100,
    marginHorizontal: AppSizes.lg,
    marginVertical: AppSizes.md,
    paddingHorizontal: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: AppSizes.sm,
    fontSize: 14,
    color: AppColors.textPrimary,
  },
  container: { paddingVertical: AppSizes.md },
  playerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    marginHorizontal: AppSizes.lg,
    marginVertical: AppSizes.sm,
    borderRadius: AppSizes.radiusMd,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderWidth: 1,
    borderColor: AppColors.gray200,
    justifyContent: "space-between",
  },
  avatar: {
    width: AppSizes.avatarLg,
    height: AppSizes.avatarLg,
    borderRadius: AppSizes.avatarLg / 2,
  },
  avatarPlaceholder: {
    backgroundColor: AppColors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  playerInfo: { flex: 1, marginLeft: AppSizes.md },
  name: {},
  area: { color: AppColors.textSecondary, marginTop: 2 },
  level: { color: AppColors.textSecondary },
  levelRatingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: AppSizes.sm,
  },
  rating: { color: AppColors.textSecondary },
  actionIcons: {
    flexDirection: "row",
    alignItems: "center",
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
  emptyListContent: {
    flexGrow: 1,
  },
  emptyText: {
    marginTop: AppSizes.lg,
    color: AppColors.textPrimary,
  },
  emptySubtext: {
    marginTop: AppSizes.xs,
    color: AppColors.textSecondary,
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
    color: AppColors.textPrimary,
  },
});

export default PlayerListScreen;
