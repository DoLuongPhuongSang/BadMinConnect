import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ImageBackground,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppColors, AppSizes, AppFonts, getTheme } from "../constants/theme";
import { useSelector } from "react-redux";
import AppHeader from "../components/AppHeader";
import { useTranslation } from "react-i18next";
import { styles as authStyles } from "../styles/authStyles";
import { ScrollView } from "react-native";

const { width } = Dimensions.get("window");

const AchievementCard = ({ achievement, isUnlocked, progress, onPress }) => {
  const { t } = useTranslation();

  const getAchievementIcon = (type) => {
    switch (type) {
      case "matches":
        return "tennisball-outline";
      case "wins":
        return "trophy-outline";
      case "streak":
        return "flame-outline";
      case "social":
        return "people-outline";
      case "skill":
        return "star-outline";
      case "loyalty":
        return "calendar-outline";
      default:
        return "medal-outline";
    }
  };

  const getAchievementColor = (type) => {
    switch (type) {
      case "matches":
        return ["#FF6B6B", "#FF8E53"];
      case "wins":
        return ["#4ECDC4", "#44A08D"];
      case "streak":
        return ["#FFA726", "#FB8C00"];
      case "social":
        return ["#AB47BC", "#8E24AA"];
      case "skill":
        return ["#42A5F5", "#1976D2"];
      case "loyalty":
        return ["#66BB6A", "#388E3C"];
      default:
        return ["#78909C", "#546E7A"];
    }
  };

  return (
    <TouchableOpacity
      style={[styles.achievementCard, !isUnlocked && styles.lockedCard]}
      onPress={() => onPress(achievement)}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={
          isUnlocked
            ? getAchievementColor(achievement.type)
            : ["#BDBDBD", "#9E9E9E"]
        }
        style={styles.achievementGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.achievementIcon}>
          <Ionicons
            name={
              isUnlocked ? getAchievementIcon(achievement.type) : "lock-closed"
            }
            size={32}
            color={AppColors.white}
          />
        </View>

        <View style={styles.achievementContent}>
          <Text style={styles.achievementTitle} numberOfLines={2}>
            {achievement.title}
          </Text>
          <Text style={styles.achievementDescription} numberOfLines={2}>
            {achievement.description}
          </Text>

          {!isUnlocked && progress !== undefined && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min((progress / achievement.requirement) * 100, 100)}%`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {progress}/{achievement.requirement}
              </Text>
            </View>
          )}

          {isUnlocked && (
            <View style={styles.unlockedBadge}>
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={AppColors.white}
              />
              <Text style={styles.unlockedText}>
                {t("achievements.unlocked") || "Đã mở khóa"}
              </Text>
            </View>
          )}
        </View>

        {isUnlocked && (
          <View style={styles.rarityBadge}>
            <Text style={styles.rarityText}>
              {t(`achievements.rarity.${achievement.rarity.toLowerCase()}`) ||
                achievement.rarity}
            </Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default function AchievementsScreen({ navigation }) {
  const { t } = useTranslation();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [userStats, setUserStats] = useState({
    totalMatches: 15,
    totalWins: 8,
    currentStreak: 3,
    longestStreak: 5,
    totalGroups: 2,
    totalFriends: 12,
    skillLevel: "Khá",
    joinDate: new Date("2024-01-01"),
  });

  const achievements = [
    {
      id: "first_match",
      title: "Lần đầu ra sân",
      description: "Chơi trận đầu tiên của bạn",
      type: "matches",
      requirement: 1,
      rarity: "Common",
      icon: "🎾",
    },
    {
      id: "match_explorer",
      title: "Nhà thám hiểm",
      description: "Chơi tại 5 sân khác nhau",
      type: "matches",
      requirement: 5,
      rarity: "Uncommon",
      icon: "🗺️",
    },
    {
      id: "century_club",
      title: "Câu lạc bộ thế kỷ",
      description: "Chơi 100 trận",
      type: "matches",
      requirement: 100,
      rarity: "Epic",
      icon: "💯",
    },

    {
      id: "first_win",
      title: "Chiến thắng đầu tiên",
      description: "Thắng trận đầu tiên",
      type: "wins",
      requirement: 1,
      rarity: "Common",
      icon: "🏆",
    },
    {
      id: "winning_streak",
      title: "Dây thắng liên tiếp",
      description: "Thắng 5 trận liên tiếp",
      type: "streak",
      requirement: 5,
      rarity: "Rare",
      icon: "🔥",
    },
    {
      id: "champion",
      title: "Nhà vô địch",
      description: "Thắng 50 trận",
      type: "wins",
      requirement: 50,
      rarity: "Epic",
      icon: "👑",
    },

    {
      id: "social_butterfly",
      title: "Bướm xã hội",
      description: "Kết bạn với 10 người chơi",
      type: "social",
      requirement: 10,
      rarity: "Uncommon",
      icon: "🦋",
    },
    {
      id: "team_player",
      title: "Cầu thủ đội",
      description: "Tham gia 10 nhóm",
      type: "social",
      requirement: 10,
      rarity: "Rare",
      icon: "🤝",
    },

    {
      id: "skill_master",
      title: "Bậc thầy kỹ năng",
      description: 'Đạt level "Chuyên nghiệp"',
      type: "skill",
      requirement: 1,
      rarity: "Legendary",
      icon: "⭐",
    },

    {
      id: "loyal_player",
      title: "Cầu thủ trung thành",
      description: "Chơi liên tục 30 ngày",
      type: "loyalty",
      requirement: 30,
      rarity: "Rare",
      icon: "📅",
    },
    {
      id: "veteran",
      title: "Cựu chiến binh",
      description: "Chơi được 1 năm",
      type: "loyalty",
      requirement: 365,
      rarity: "Epic",
      icon: "🎖️",
    },
  ];

  const categories = [
    {
      id: "all",
      label: t("achievements.categories.all") || "Tất cả",
      icon: "grid-outline",
    },
    {
      id: "matches",
      label: t("achievements.categories.matches") || "Trận đấu",
      icon: "tennisball-outline",
    },
    {
      id: "wins",
      label: t("achievements.categories.wins") || "Chiến thắng",
      icon: "trophy-outline",
    },
    {
      id: "social",
      label: t("achievements.categories.social") || "Xã hội",
      icon: "people-outline",
    },
    {
      id: "skill",
      label: t("achievements.categories.skill") || "Kỹ năng",
      icon: "star-outline",
    },
  ];

  const getAchievementProgress = (achievement) => {
    switch (achievement.id) {
      case "first_match":
      case "match_explorer":
        return userStats.totalMatches;
      case "century_club":
        return userStats.totalMatches;
      case "first_win":
        return userStats.totalWins;
      case "winning_streak":
        return userStats.longestStreak;
      case "champion":
        return userStats.totalWins;
      case "social_butterfly":
        return userStats.totalFriends;
      case "team_player":
        return userStats.totalGroups;
      case "skill_master":
        return userStats.skillLevel === "Chuyên nghiệp" ? 1 : 0;
      case "loyal_player":
      case "veteran":
        const daysSinceJoin = Math.floor(
          (new Date() - userStats.joinDate) / (1000 * 60 * 60 * 24),
        );
        return daysSinceJoin;
      default:
        return 0;
    }
  };

  const filteredAchievements =
    selectedCategory === "all"
      ? achievements
      : achievements.filter(
          (achievement) => achievement.type === selectedCategory,
        );

  const stats = [
    {
      label: t("achievements.stats.matches") || "Tổng trận",
      value: userStats.totalMatches,
      icon: "tennisball-outline",
      color: "#FF6B6B",
    },
    {
      label: t("achievements.stats.wins") || "Thắng",
      value: userStats.totalWins,
      icon: "trophy-outline",
      color: "#4ECDC4",
    },
    {
      label: t("achievements.stats.streak") || "Chuỗi thắng",
      value: userStats.currentStreak,
      icon: "flame-outline",
      color: "#FFA726",
    },
    {
      label: t("achievements.stats.groups") || "Nhóm",
      value: userStats.totalGroups,
      icon: "people-outline",
      color: "#AB47BC",
    },
  ];

  const renderAchievement = ({ item }) => {
    const progress = getAchievementProgress(item);
    const isUnlocked = progress >= item.requirement;

    return (
      <AchievementCard
        achievement={item}
        isUnlocked={isUnlocked}
        progress={progress}
        onPress={(achievement) => {
          console.log("Achievement pressed:", achievement);
        }}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={theme.backgroundImage1}
        style={authStyles.background}
        resizeMode="cover"
      >
        <AppHeader
          title={t("achievements.title") || "Thành tích"}
          onBackPress={() => navigation.goBack()}
        />

        <View style={styles.content}>
          {/* Stats Overview */}
          <View style={styles.statsContainer}>
            {stats.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                <LinearGradient
                  colors={[stat.color + "20", stat.color + "10"]}
                  style={styles.statGradient}
                >
                  <Ionicons name={stat.icon} size={24} color={stat.color} />
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </LinearGradient>
              </View>
            ))}
          </View>

          {/* Categories */}
          <View style={styles.categoriesWrapper}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesContainer}
            >
              {categories.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.categoryButton,
                    selectedCategory === item.id && styles.categoryButtonActive,
                  ]}
                  onPress={() => setSelectedCategory(item.id)}
                >
                  <Ionicons
                    name={item.icon}
                    size={20}
                    color={
                      selectedCategory === item.id
                        ? AppColors.white
                        : AppColors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === item.id && styles.categoryTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          {/* Achievements List */}
          <FlatList
            data={filteredAchievements}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.achievementsContainer}
            showsVerticalScrollIndicator={false}
            renderItem={renderAchievement}
            numColumns={2}
            columnWrapperStyle={styles.achievementRow}
          />
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    flex: 1,
    paddingHorizontal: AppSizes.lg,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: AppSizes.md,
    marginBottom: AppSizes.lg,
  },
  statCard: {
    flex: 1,
    marginHorizontal: AppSizes.xs,
    borderRadius: AppSizes.radiusMd,
    overflow: "hidden",
  },
  statGradient: {
    padding: AppSizes.md,
    alignItems: "center",
    minHeight: 80,
  },
  statValue: {
    fontSize: AppFonts.xl,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginTop: AppSizes.xs,
  },
  statLabel: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    textAlign: "center",
    marginTop: AppSizes.xs,
  },
  categoriesContainer: {
    paddingHorizontal: AppSizes.lg,
    alignItems: "center",
  },

  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    height: 44,
    paddingHorizontal: AppSizes.lg,

    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: AppSizes.radiusFull,
    marginRight: AppSizes.md,
    borderWidth: 1,
    borderColor: AppColors.gray200,
    minWidth: 110,
  },

  categoryButtonActive: {
    backgroundColor: AppColors.secondary,
    borderColor: AppColors.secondary,
  },
  categoryText: {
    fontSize: AppFonts.md,
    lineHeight: AppFonts.md + 2,
    color: AppColors.textSecondary,
    marginLeft: AppSizes.xs,
    fontWeight: AppFonts.medium,
  },

  categoriesWrapper: {
    marginBottom: AppSizes.lg,
  },
  categoryTextActive: {
    color: AppColors.white,
    fontWeight: AppFonts.semiBold,
  },
  achievementsContainer: {
    paddingBottom: AppSizes.xxl * 2,
  },
  achievementRow: {
    justifyContent: "space-between",
    marginBottom: AppSizes.md,
  },
  achievementCard: {
    width: (width - AppSizes.lg * 2 - AppSizes.md) / 2,
    borderRadius: AppSizes.radiusLg,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  lockedCard: {
    opacity: 0.7,
  },
  achievementGradient: {
    padding: AppSizes.md,
    minHeight: 140,
  },
  achievementIcon: {
    alignSelf: "center",
    marginBottom: AppSizes.sm,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.bold,
    color: AppColors.white,
    textAlign: "center",
    marginBottom: AppSizes.xs,
  },
  achievementDescription: {
    fontSize: AppFonts.sm,
    color: AppColors.white,
    textAlign: "center",
    opacity: 0.9,
    marginBottom: AppSizes.sm,
  },
  progressContainer: {
    marginTop: AppSizes.sm,
  },
  progressBar: {
    height: 4,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 2,
    marginBottom: AppSizes.xs,
  },
  progressFill: {
    height: "100%",
    backgroundColor: AppColors.white,
    borderRadius: 2,
  },
  progressText: {
    fontSize: AppFonts.xs,
    color: AppColors.white,
    textAlign: "center",
    opacity: 0.8,
  },
  unlockedBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: AppSizes.sm,
    paddingVertical: AppSizes.xs,
    borderRadius: AppSizes.radiusMd,
    marginTop: AppSizes.sm,
  },
  unlockedText: {
    fontSize: AppFonts.sm,
    color: AppColors.white,
    marginLeft: AppSizes.xs,
    fontWeight: AppFonts.semiBold,
  },
  rarityBadge: {
    position: "absolute",
    top: AppSizes.sm,
    right: AppSizes.sm,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingHorizontal: AppSizes.xs,
    paddingVertical: 2,
    borderRadius: AppSizes.radiusSm,
  },
  rarityText: {
    fontSize: AppFonts.xs,
    color: AppColors.white,
    fontWeight: AppFonts.bold,
  },
});
