import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ImageBackground,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppColors, AppSizes, AppFonts, getTheme } from "../constants/theme";
import { useSelector } from "react-redux";
import AppHeader from "../components/AppHeader";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import { styles as authStyles } from "../styles/authStyles";

const TournamentCard = ({ tournament, onPress }) => {
  const { t } = useTranslation();

  const getStatusColor = (status) => {
    switch (status) {
      case "upcoming":
        return ["#42A5F5", "#1976D2"];
      case "ongoing":
        return ["#FFA726", "#FB8C00"];
      case "completed":
        return ["#66BB6A", "#388E3C"];
      default:
        return ["#BDBDBD", "#9E9E9E"];
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "upcoming":
        return t("tournament.status.upcoming") || "Sắp diễn ra";
      case "ongoing":
        return t("tournament.status.ongoing") || "Đang diễn ra";
      case "completed":
        return t("tournament.status.completed") || "Đã kết thúc";
      default:
        return t("tournament.status.unknown") || "Không xác định";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <TouchableOpacity
      style={styles.tournamentCard}
      onPress={() => onPress(tournament)}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={["rgba(204, 250, 190, 0.95)", "rgba(204, 250, 190, 0.85)"]}
        style={styles.cardGradient}
      >
        <View style={styles.cardHeader}>
          <View style={styles.tournamentInfo}>
            <Text style={styles.tournamentName} numberOfLines={2}>
              {tournament.name}
            </Text>
            <Text style={styles.tournamentOrganizer}>
              {t("tournament.organizer") || "Tổ chức bởi"}:{" "}
              {tournament.organizer}
            </Text>
          </View>

          <View style={styles.statusContainer}>
            <LinearGradient
              colors={getStatusColor(tournament.status)}
              style={styles.statusBadge}
            >
              <Text style={styles.statusText}>
                {getStatusText(tournament.status)}
              </Text>
            </LinearGradient>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.tournamentDetails}>
            <View style={styles.detailItem}>
              <Ionicons
                name="calendar-outline"
                size={16}
                color={AppColors.textSecondary}
              />
              <Text style={styles.detailText}>
                {formatDate(tournament.startDate)}
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Ionicons
                name="location-outline"
                size={16}
                color={AppColors.textSecondary}
              />
              <Text style={styles.detailText} numberOfLines={1}>
                {tournament.location}
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Ionicons
                name="people-outline"
                size={16}
                color={AppColors.textSecondary}
              />
              <Text style={styles.detailText}>
                {tournament.currentPlayers}/{tournament.maxPlayers}{" "}
                {t("tournament.players") || "người chơi"}
              </Text>
            </View>
          </View>

          <View style={styles.prizeInfo}>
            <Ionicons
              name="trophy-outline"
              size={20}
              color={AppColors.warning}
            />
            <Text style={styles.prizeText}>
              {t("tournament.prize") || "Giải thưởng"}:{" "}
              {tournament.prize || t("tournament.noPrize") || "Chưa công bố"}
            </Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.tournamentType}>
            <Text style={styles.typeText}>
              {tournament.type === "single-elimination"
                ? t("tournament.type.singleElimination") || "Loại trực tiếp"
                : tournament.type === "round-robin"
                  ? t("tournament.type.roundRobin") || "Vòng tròn"
                  : t("tournament.type.league") || "Giải đấu"}
            </Text>
          </View>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={AppColors.secondary}
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default function TournamentListScreen({ navigation }) {
  const { t } = useTranslation();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("all");

  // Mock tournament data
  const mockTournaments = [
    {
      id: "1",
      name: "Giải Cầu Lông Mở Rộng TP.HCM 2024",
      organizer: "CLB Cầu Lông Sài Gòn",
      status: "upcoming",
      startDate: "2024-02-15",
      endDate: "2024-02-16",
      location: "Sân Cầu Lông Tân Bình, TP.HCM",
      currentPlayers: 24,
      maxPlayers: 32,
      prize: "5.000.000đ",
      type: "single-elimination",
      description:
        "Giải đấu dành cho tất cả các tay vợt từ beginner đến professional",
      entryFee: 200000,
    },
    {
      id: "2",
      name: "Cúp Cầu Lông Sinh Viên UIT",
      organizer: "UIT Badminton Club",
      status: "ongoing",
      startDate: "2024-01-20",
      endDate: "2024-01-22",
      location: "Sân Thể Thao UIT",
      currentPlayers: 16,
      maxPlayers: 16,
      prize: "2.000.000đ + Cup",
      type: "single-elimination",
      description: "Giải đấu nội bộ dành cho sinh viên UIT",
      entryFee: 50000,
    },
    {
      id: "3",
      name: "Giải Doubles Championship 2024",
      organizer: "Federation Vietnam Badminton",
      status: "completed",
      startDate: "2024-01-10",
      endDate: "2024-01-12",
      location: "Sân Quốc Gia Mỹ Đình",
      currentPlayers: 32,
      maxPlayers: 32,
      prize: "15.000.000đ",
      type: "single-elimination",
      description: "Giải đấu đôi nam/nữ chuyên nghiệp",
      entryFee: 500000,
    },
    {
      id: "4",
      name: "Weekend Fun Tournament",
      organizer: "Badminton Lovers",
      status: "upcoming",
      startDate: "2024-02-03",
      endDate: "2024-02-04",
      location: "Sân Cầu Lông Quận 7",
      currentPlayers: 8,
      maxPlayers: 16,
      prize: "1.000.000đ + Voucher",
      type: "round-robin",
      description: "Giải đấu vui vẻ cuối tuần cho mọi level",
      entryFee: 100000,
    },
  ];

  useEffect(() => {
    loadTournaments();
  }, []);

  const loadTournaments = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Simulate API call
      setTimeout(() => {
        setTournaments(mockTournaments);
        setLoading(false);
        setRefreshing(false);
      }, 1000);
    } catch (error) {
      console.error("Error loading tournaments:", error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadTournaments(true);
  };

  const handleTournamentPress = (tournament) => {
    navigation.navigate("TournamentDetailScreen", { tournament });
  };

  const handleCreateTournament = () => {
    Alert.alert(
      t("tournament.developingTitle"),
      t("tournament.developingMessage"),
      [{ text: t("common.ok") || "OK" }],
    );
  };

  const filteredTournaments =
    selectedFilter === "all"
      ? tournaments
      : tournaments.filter(
          (tournament) => tournament.status === selectedFilter,
        );

  const filterOptions = [
    {
      id: "all",
      label: t("tournament.filter.all") || "Tất cả",
      count: tournaments.length,
    },
    {
      id: "upcoming",
      label: t("tournament.filter.upcoming") || "Sắp diễn ra",
      count: tournaments.filter((t) => t.status === "upcoming").length,
    },
    {
      id: "ongoing",
      label: t("tournament.filter.ongoing") || "Đang diễn ra",
      count: tournaments.filter((t) => t.status === "ongoing").length,
    },
    {
      id: "completed",
      label: t("tournament.filter.completed") || "Đã kết thúc",
      count: tournaments.filter((t) => t.status === "completed").length,
    },
  ];

  const renderFilterButton = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        selectedFilter === item.id && styles.filterButtonActive,
      ]}
      onPress={() => setSelectedFilter(item.id)}
    >
      <Text
        style={[
          styles.filterText,
          selectedFilter === item.id && styles.filterTextActive,
        ]}
      >
        {item.label} ({item.count})
      </Text>
    </TouchableOpacity>
  );

  const renderTournament = ({ item }) => (
    <TournamentCard tournament={item} onPress={handleTournamentPress} />
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.secondary} />
          <Text style={styles.loadingText}>
            {t("tournament.loading") || "Đang tải giải đấu..."}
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
          title={t("tournament.title") || "Giải đấu"}
          onBackPress={() => navigation.goBack()}
        />

        <View style={styles.content}>
          {/* Create Tournament Button */}
          <TouchableOpacity
            style={styles.createButton}
            onPress={handleCreateTournament}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[AppColors.secondaryLight, AppColors.secondary]}
              style={styles.createButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="add" size={24} color={AppColors.white} />
              <Text style={styles.createButtonText}>
                {t("tournament.create") || "Tạo giải đấu"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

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

          {/* Tournaments List */}
          <FlatList
            data={filteredTournaments}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.tournamentsContainer}
            showsVerticalScrollIndicator={false}
            renderItem={renderTournament}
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
                  name="trophy-outline"
                  size={64}
                  color={AppColors.gray400}
                />
                <Text style={styles.emptyText}>
                  {t("tournament.empty.title") || "Chưa có giải đấu nào"}
                </Text>
                <Text style={styles.emptySubtext}>
                  {t("tournament.empty.subtitle") ||
                    "Hãy tạo giải đấu đầu tiên của bạn!"}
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
  createButton: {
    marginTop: AppSizes.md,
    marginBottom: AppSizes.lg,
    borderRadius: AppSizes.radiusMd,
    overflow: "hidden",
  },
  createButtonGradient: {
    flexDirection: "row",
    paddingVertical: AppSizes.md,
    paddingHorizontal: AppSizes.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  createButtonText: {
    color: AppColors.white,
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    marginLeft: AppSizes.sm,
  },
  filtersContainer: {
    paddingVertical: "center",
  },
  filtersWrapper: {
    marginBottom: AppSizes.lg,
  },
  filterButton: {
    alignItems: "center",
    justifyContent: "center",
    height: 36,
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
    fontWeight: AppFonts.medium,
  },
  filterTextActive: {
    color: AppColors.white,
    fontWeight: AppFonts.semiBold,
  },
  tournamentsContainer: {
    paddingBottom: AppSizes.xxl * 2,
  },
  tournamentCard: {
    marginBottom: AppSizes.md,
    borderRadius: AppSizes.radiusLg,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardGradient: {
    borderRadius: AppSizes.radiusLg,
    padding: AppSizes.lg,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: AppSizes.md,
  },
  tournamentInfo: {
    flex: 1,
    marginRight: AppSizes.md,
  },
  tournamentName: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.xs,
  },
  tournamentOrganizer: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
  },
  statusContainer: {
    alignItems: "flex-end",
  },
  statusBadge: {
    paddingHorizontal: AppSizes.sm,
    paddingVertical: AppSizes.xs,
    borderRadius: AppSizes.radiusMd,
  },
  statusText: {
    fontSize: AppFonts.xs,
    color: AppColors.white,
    fontWeight: AppFonts.semiBold,
  },
  cardBody: {
    marginBottom: AppSizes.md,
  },
  tournamentDetails: {
    marginBottom: AppSizes.md,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: AppSizes.xs,
  },
  detailText: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginLeft: AppSizes.xs,
    flex: 1,
  },
  prizeInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  prizeText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.warning,
    marginLeft: AppSizes.xs,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tournamentType: {
    backgroundColor: "rgba(0, 0, 0, 0.1)",
    paddingHorizontal: AppSizes.sm,
    paddingVertical: AppSizes.xs,
    borderRadius: AppSizes.radiusMd,
  },
  typeText: {
    fontSize: AppFonts.xs,
    color: AppColors.textPrimary,
    fontWeight: AppFonts.medium,
  },
  actionButton: {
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
