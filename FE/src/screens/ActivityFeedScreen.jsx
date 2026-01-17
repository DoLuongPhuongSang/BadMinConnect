import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ImageBackground,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppColors, AppSizes, AppFonts, getTheme } from "../constants/theme";
import { useSelector } from "react-redux";
import AppHeader from "../components/AppHeader";
import SocialActions from "../components/SocialActions";
import { useTranslation } from "react-i18next";
import { styles as authStyles } from "../styles/authStyles";

const ActivityItem = ({ activity, onLike, onComment, onShare, onBookmark }) => {
  const { t } = useTranslation();

  const getActivityIcon = (type) => {
    switch (type) {
      case "match_completed":
        return "tennisball-outline";
      case "tournament_joined":
        return "trophy-outline";
      case "achievement_unlocked":
        return "medal-outline";
      case "friend_added":
        return "people-outline";
      case "level_up":
        return "star-outline";
      default:
        return "ellipse-outline";
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case "match_completed":
        return AppColors.secondary;
      case "tournament_joined":
        return AppColors.warning;
      case "achievement_unlocked":
        return AppColors.primary;
      case "friend_added":
        return AppColors.success;
      case "level_up":
        return AppColors.info;
      default:
        return AppColors.gray500;
    }
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));

    if (diffInMinutes < 1) return t("activity.justNow") || "Vừa xong";
    if (diffInMinutes < 60)
      return `${diffInMinutes}${t("time.minutes") || "m"}`;
    if (diffInMinutes < 1440)
      return `${Math.floor(diffInMinutes / 60)}${t("time.hours") || "h"}`;
    return `${Math.floor(diffInMinutes / 1440)}${t("time.days") || "d"}`;
  };

  return (
    <View style={styles.activityItem}>
      <View style={styles.activityHeader}>
        <View style={styles.userAvatar}>
          <Ionicons
            name={getActivityIcon(activity.type)}
            size={20}
            color={getActivityColor(activity.type)}
          />
        </View>

        <View style={styles.activityContent}>
          <Text style={styles.activityText}>
            <Text style={styles.username}>{activity.username}</Text>{" "}
            {activity.description}
          </Text>
          <Text style={styles.timestamp}>
            {formatTimeAgo(activity.timestamp)}
          </Text>
        </View>

        <TouchableOpacity style={styles.moreButton}>
          <Ionicons
            name="ellipsis-horizontal"
            size={16}
            color={AppColors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {activity.image && (
        <View style={styles.activityImage}>
          <Text style={styles.imagePlaceholder}>[Match Result Image]</Text>
        </View>
      )}

      <SocialActions
        likes={activity.likes || 0}
        comments={activity.comments?.length || 0}
        shares={activity.shares || 0}
        isLiked={activity.isLiked || false}
        isBookmarked={activity.isBookmarked || false}
        onLike={(liked) => onLike(activity.id, liked)}
        onComment={() => onComment(activity.id)}
        onShare={(method) => onShare(activity.id, method)}
        onBookmark={(bookmarked) => onBookmark(activity.id, bookmarked)}
        showComments={activity.showComments}
        commentsData={activity.comments || []}
        onAddComment={(text) => onComment(activity.id, text)}
        onLikeComment={(commentId) => onLike(activity.id, true, commentId)}
        onReplyComment={(commentId) => onComment(activity.id, "", commentId)}
      />
    </View>
  );
};

export default function ActivityFeedScreen({ navigation }) {
  const { t } = useTranslation();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("all");

  const mockActivities = [
    {
      id: "1",
      username: "Nguyễn Văn A",
      type: "match_completed",
      description: "đã hoàn thành trận đấu với tỷ số 21-19",
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      likes: 12,
      shares: 3,
      isLiked: false,
      isBookmarked: false,
      showComments: false,
      comments: [
        {
          id: "c1",
          username: "Trần Thị B",
          text: "Trận hay quá! Chúc mừng bạn 🎉",
          timestamp: "2h ago",
          likes: 2,
          isLiked: false,
        },
        {
          id: "c2",
          username: "Lê Văn C",
          text: "Điểm số cân sức quá!",
          timestamp: "1h ago",
          likes: 1,
          isLiked: true,
        },
      ],
    },
    {
      id: "2",
      username: "Mai Thị D",
      type: "achievement_unlocked",
      description: 'đã mở khóa thành tích "Chiến thắng đầu tiên"',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      likes: 8,
      shares: 1,
      isLiked: true,
      isBookmarked: false,
      showComments: false,
      comments: [],
    },
    {
      id: "3",
      username: "Phạm Văn E",
      type: "tournament_joined",
      description: 'đã tham gia giải đấu "Cúp Cầu Lông Sinh Viên UIT"',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
      likes: 15,
      shares: 5,
      isLiked: false,
      isBookmarked: true,
      showComments: false,
      comments: [
        {
          id: "c3",
          username: "Hoàng Thị F",
          text: "Chúc bạn thi đấu tốt! 💪",
          timestamp: "3h ago",
          likes: 3,
          isLiked: false,
        },
      ],
    },
    {
      id: "4",
      username: "Đỗ Văn G",
      type: "level_up",
      description: 'đã lên level "Khá"',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
      likes: 6,
      shares: 2,
      isLiked: false,
      isBookmarked: false,
      showComments: false,
      comments: [],
    },
    {
      id: "5",
      username: "Vũ Thị H",
      type: "friend_added",
      description: "đã kết bạn với Nguyễn Văn I",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8),
      likes: 4,
      shares: 0,
      isLiked: false,
      isBookmarked: false,
      showComments: false,
      comments: [],
    },
  ];

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setTimeout(() => {
        setActivities(mockActivities);
        setLoading(false);
        setRefreshing(false);
      }, 1000);
    } catch (error) {
      console.error("Error loading activities:", error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadActivities(true);
  };

  const handleLike = (activityId, liked, commentId = null) => {
    setActivities((prevActivities) =>
      prevActivities.map((activity) => {
        if (activity.id === activityId) {
          if (commentId) {
            return {
              ...activity,
              comments: activity.comments.map((comment) =>
                comment.id === commentId
                  ? {
                      ...comment,
                      isLiked: !comment.isLiked,
                      likes: comment.isLiked
                        ? comment.likes - 1
                        : comment.likes + 1,
                    }
                  : comment,
              ),
            };
          } else {
            return {
              ...activity,
              isLiked: liked,
              likes: liked ? activity.likes + 1 : activity.likes - 1,
            };
          }
        }
        return activity;
      }),
    );
  };

  const handleComment = (activityId, text = "", replyTo = null) => {
    setActivities((prevActivities) =>
      prevActivities.map((activity) => {
        if (activity.id === activityId) {
          if (text) {
            const newComment = {
              id: `c${Date.now()}`,
              username: "Bạn",
              text: text,
              timestamp: t("activity.justNow") || "Vừa xong",
              likes: 0,
              isLiked: false,
            };

            return {
              ...activity,
              comments: [...activity.comments, newComment],
              showComments: true,
            };
          } else {
            return {
              ...activity,
              showComments: !activity.showComments,
            };
          }
        }
        return activity;
      }),
    );
  };

  const handleShare = (activityId, method) => {
    console.log(`Sharing activity ${activityId} via ${method}`);
  };

  const handleBookmark = (activityId, bookmarked) => {
    setActivities((prevActivities) =>
      prevActivities.map((activity) =>
        activity.id === activityId
          ? { ...activity, isBookmarked: bookmarked }
          : activity,
      ),
    );
  };

  const filterOptions = [
    {
      id: "all",
      label: t("activity.filter.all") || "Tất cả",
      icon: "grid-outline",
    },
    {
      id: "matches",
      label: t("activity.filter.matches") || "Trận đấu",
      icon: "tennisball-outline",
    },
    {
      id: "tournaments",
      label: t("activity.filter.tournaments") || "Giải đấu",
      icon: "trophy-outline",
    },
    {
      id: "achievements",
      label: t("activity.filter.achievements") || "Thành tích",
      icon: "medal-outline",
    },
    {
      id: "social",
      label: t("activity.filter.social") || "Xã hội",
      icon: "people-outline",
    },
  ];

  const getFilteredActivities = () => {
    if (selectedFilter === "all") return activities;

    const typeMap = {
      matches: ["match_completed"],
      tournaments: ["tournament_joined"],
      achievements: ["achievement_unlocked", "level_up"],
      social: ["friend_added"],
    };

    return activities.filter((activity) =>
      typeMap[selectedFilter]?.includes(activity.type),
    );
  };

  const renderFilterButton = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        selectedFilter === item.id && styles.filterButtonActive,
      ]}
      onPress={() => setSelectedFilter(item.id)}
    >
      <Ionicons
        name={item.icon}
        size={16}
        color={
          selectedFilter === item.id ? AppColors.white : AppColors.textSecondary
        }
      />
      <Text
        style={[
          styles.filterText,
          selectedFilter === item.id && styles.filterTextActive,
        ]}
      >
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  const renderActivity = ({ item }) => (
    <ActivityItem
      activity={item}
      onLike={handleLike}
      onComment={handleComment}
      onShare={handleShare}
      onBookmark={handleBookmark}
    />
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.secondary} />
          <Text style={styles.loadingText}>
            {t("activity.loading") || "Đang tải hoạt động..."}
          </Text>
        </View>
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
        <AppHeader
          title={t("activity.title") || "Hoạt động"}
          onBackPress={() => navigation.goBack()}
        />

        <View style={styles.content}>
          {/* Filters */}
          <View style={styles.filtersWrapper}>
            <FlatList
              data={filterOptions}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersContainer}
              renderItem={renderFilterButton}
            />
          </View>
          {/* Activities List */}

          <FlatList
            data={getFilteredActivities()}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.activitiesContainer}
            showsVerticalScrollIndicator={false}
            renderItem={renderActivity}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[AppColors.secondary]}
                tintColor={AppColors.secondary}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="document-outline"
                  size={64}
                  color={AppColors.gray400}
                />
                <Text style={styles.emptyText}>
                  {t("activity.empty.title") || "Chưa có hoạt động nào"}
                </Text>
                <Text style={styles.emptySubtext}>
                  {t("activity.empty.subtitle") ||
                    "Hoạt động của bạn và bạn bè sẽ xuất hiện ở đây"}
                </Text>
              </View>
            }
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: AppSizes.md,
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  filtersContainer: {
    alignItems: "center",
  },
  filtersWrapper: {
    marginTop: AppSizes.md,
    marginBottom: AppSizes.lg,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 40,
    paddingHorizontal: AppSizes.md,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: AppSizes.radiusFull,
    marginRight: AppSizes.sm,
    borderWidth: 1,
    borderColor: AppColors.gray200,
  },

  filterButtonActive: {
    backgroundColor: AppColors.secondary,
    borderColor: AppColors.secondary,
  },
  filterText: {
    fontSize: AppFonts.sm,
    lineHeight: AppFonts.sm + 2,
    color: AppColors.textSecondary,
    marginLeft: AppSizes.xs,
    fontWeight: AppFonts.medium,
  },

  filterTextActive: {
    color: AppColors.white,
    fontWeight: AppFonts.semiBold,
  },
  activitiesContainer: {
    paddingBottom: AppSizes.xxl * 2,
  },
  activityItem: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: AppSizes.radiusLg,
    marginBottom: AppSizes.md,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  activityHeader: {
    flexDirection: "row",
    padding: AppSizes.md,
    alignItems: "center",
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: AppSizes.radiusFull,
    backgroundColor: "rgba(76, 198, 196, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: AppSizes.md,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    lineHeight: 20,
  },
  username: {
    fontWeight: AppFonts.semiBold,
    color: AppColors.secondary,
  },
  timestamp: {
    fontSize: AppFonts.xs,
    color: AppColors.textSecondary,
    marginTop: AppSizes.xs,
  },
  activityImage: {
    height: 200,
    backgroundColor: AppColors.gray100,
    justifyContent: "center",
    alignItems: "center",
  },
  imagePlaceholder: {
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  moreButton: {
    padding: AppSizes.xs,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 80,
    paddingHorizontal: AppSizes.xl,
  },
  emptyText: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginTop: AppSizes.lg,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginTop: AppSizes.sm,
    textAlign: "center",
  },
});
