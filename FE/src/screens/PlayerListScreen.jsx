import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  FlatList,
  View,
  Text,
  Image,
  TouchableOpacity,
  Linking,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ImageBackground,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppSizes, AppColors, AppFonts, getTheme } from "../constants/theme";
import userService from "../services/userService";
import chatService from "../services/chatService";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { styles as authStyles } from "../styles/authStyles";

const PlayerItem = ({ item, onPress, onChatPress, t }) => (
  <View style={styles.card}>
    <TouchableOpacity
      onPress={() => onPress(item)}
      style={styles.cardTouchable}
      activeOpacity={0.7}
    >
      {item.avatar ? (
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.avatarPlaceholder]}>
          <Ionicons name="person" size={32} color={AppColors.white} />
        </View>
      )}
      <View style={styles.playerInfo}>
        <Text style={styles.name} numberOfLines={1}>
          {item.username}
        </Text>
        <Text style={styles.area} numberOfLines={1}>
          {item.area || t("playerList.level.unknown")}
        </Text>
        <View style={styles.levelRatingRow}>
          <Text style={styles.level}>
            {item.level || t("playerList.level.unranked")}
          </Text>
          {item.rating && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={12} color={AppColors.warning} />
              <Text style={styles.rating}>{item.rating.toFixed(1)}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.actionIcons}>
        {item.phone && (
          <TouchableOpacity
            onPress={() => Linking.openURL(`tel:${item.phone}`)}
            style={styles.iconButton}
          >
            <Ionicons name="call" size={20} color={AppColors.secondary} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => onChatPress(item)}
          style={styles.iconButton}
        >
          <Ionicons name="chatbubble" size={20} color={AppColors.secondary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  </View>
);

const PlayerListScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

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
        <Text style={styles.emptyText}>
          {searchQuery ? t("playerList.empty.search") : t("playerList.empty.noPlayers")}
        </Text>
        <Text style={styles.emptySubtext}>
          {searchQuery
            ? t("playerList.empty.searchSubtext")
            : t("playerList.empty.noPlayersSubtext")}
        </Text>
      </View>
    );
  };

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
            <Ionicons name="arrow-back" size={24} color={AppColors.white} />
          </TouchableOpacity>
          <Text style={styles.title}>{t("playerList.title")}</Text>
          <View style={styles.backButton} />
        </LinearGradient>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={AppColors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder={t("playerList.search.placeholder")}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={AppColors.textSecondary}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color={AppColors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {loading && players.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={AppColors.secondary} />
            <Text style={styles.loadingText}>{t("common.loading")}</Text>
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
              players.length === 0 ? styles.emptyList : styles.list
            }
            ItemSeparatorComponent={() => <View style={{ height: AppSizes.md }} />}
            ListEmptyComponent={renderEmptyState}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[AppColors.secondary]}
                tintColor={AppColors.secondary}
              />
            }
            showsVerticalScrollIndicator={false}
          />
        )}

        {creating && (
          <View style={styles.creatingOverlay}>
            <ActivityIndicator size="large" color={AppColors.secondary} />
            <Text style={styles.creatingText}>{t("playerList.creating")}</Text>
          </View>
        )}
      </ImageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginHorizontal: AppSizes.lg,
    marginVertical: AppSizes.md,
    paddingHorizontal: AppSizes.md,
    paddingVertical: AppSizes.sm,
    borderRadius: AppSizes.radiusMd,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: AppSizes.sm,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
  },
  list: {
    padding: AppSizes.lg,
    paddingBottom: AppSizes.xxl * 3,
  },
  emptyList: {
    flex: 1,
    paddingBottom: AppSizes.xxl * 3,
  },
  card: {
    backgroundColor: 'rgba(204, 250, 190, 0.90)',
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
  cardTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: AppSizes.radiusFull,
    borderWidth: 2,
    borderColor: AppColors.primary,
  },
  avatarPlaceholder: {
    backgroundColor: AppColors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerInfo: {
    flex: 1,
    marginLeft: AppSizes.md,
  },
  name: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginBottom: 2,
  },
  area: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginBottom: 4,
  },
  level: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
  },
  levelRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSizes.sm,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: AppFonts.sm,
    color: AppColors.warning,
    fontWeight: AppFonts.semiBold,
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSizes.sm,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: AppSizes.radiusFull,
    backgroundColor: AppColors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppColors.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: AppSizes.md,
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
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
  creatingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  creatingText: {
    marginTop: AppSizes.md,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
  },
});

export default PlayerListScreen;
