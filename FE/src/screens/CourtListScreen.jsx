import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  SafeAreaView,
  ImageBackground,
  TextInput,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Picker } from "@react-native-picker/picker";
import { LinearGradient } from "expo-linear-gradient";
import { AppColors, AppSizes, AppFonts, getTheme } from "../constants/theme";
import { getCourts, getCourtsOnMap } from "../services/courtService";
import * as Location from "expo-location";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { styles as authStyles } from "../styles/authStyles";

const CourtCard = ({ item, onPress }) => {
  const { t } = useTranslation();

  const formatPrice = (priceRange) => {
    if (!priceRange) return t("courtList.contact");
    const min = priceRange.min || 0;
    const max = priceRange.max || 0;
    if (min === max) return `${min.toLocaleString()}đ${t("courtList.perHour")}`;
    return `${min.toLocaleString()}đ - ${max.toLocaleString()}đ${t("courtList.perHour")}`;
  };

  const imageUri =
    item.images && item.images.length > 0
      ? item.images[0]
      : "https://placehold.co/96x96/cccccc/ffffff?text=No+Image";

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardTouchable}
        onPress={() => onPress(item)}
        activeOpacity={0.7}
      >
        <Image source={{ uri: imageUri }} style={styles.image} />
        <View style={styles.cardBody}>
          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.address} numberOfLines={2}>
            {item.address}
          </Text>
          <View style={styles.row}>
            <Text style={styles.price}>{formatPrice(item.priceRange)}</Text>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color={AppColors.warning} />
              <Text style={styles.rating}>
                {item.rating?.toFixed(1) || t("courtList.rating")}
              </Text>
            </View>
          </View>
          <View style={styles.courtInfo}>
            <Text style={styles.courtType}>
              {item.type === "indoor"
                ? t("courtList.courtType.indoor")
                : t("courtList.courtType.outdoor")}
            </Text>
            <Text style={styles.totalCourts}>
              {item.totalCourts} {t("courtList.courts")}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={AppColors.gray500} />
      </TouchableOpacity>
    </View>
  );
};

export default function CourtListScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const [courts, setCourts] = useState([]);
  const [filteredCourts, setFilteredCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [filterVisible, setFilterVisible] = useState(false);
  const [priceRange, setPriceRange] = useState("0-999999");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortOption, setSortOption] = useState("rating");
  const [userLocation, setUserLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [featuredCourts, setFeaturedCourts] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const current = await Location.getCurrentPositionAsync({});
          setUserLocation({
            latitude: current.coords.latitude,
            longitude: current.coords.longitude,
          });
        }
      } catch (error) {
        console.log("Location permission denied or error:", error);
      }
    })();
  }, []);

  const fetchCourts = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const data = await getCourts();
      setCourts(data);
      setFilteredCourts(data);

      // Set featured courts (top rated courts with rating >= 4.5)
      const featured = data
        .filter((court) => court.rating && court.rating >= 4.5)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 5); // Show top 5 featured courts
      setFeaturedCourts(featured);
    } catch (err) {
      console.error("Error fetching courts:", err);
      setError(t("courtList.error.load"));
      Alert.alert(t("common.error"), t("courtList.error.loadWithNetwork"), [
        { text: t("common.ok") },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCourts();
  }, []);

  useEffect(() => {
    let result = [...courts];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (court) =>
          (court.name && court.name.toLowerCase().includes(q)) ||
          (court.address && court.address.toLowerCase().includes(q)),
      );
    }

    const [minPrice, maxPrice] = priceRange.split("-").map(Number);
    result = result.filter((court) => {
      const courtPrice = court.priceRange?.max || court.priceRange?.min || 0;
      return courtPrice >= minPrice && courtPrice <= maxPrice;
    });

    if (typeFilter !== "all") {
      result = result.filter((court) => court.type === typeFilter);
    }

    result.sort((a, b) => {
      switch (sortOption) {
        case "rating":
          return (b.rating || 0) - (a.rating || 0);
        case "price_low":
          const priceA = a.priceRange?.min || 0;
          const priceB = b.priceRange?.min || 0;
          return priceA - priceB;
        case "price_high":
          const priceAHigh = a.priceRange?.max || 0;
          const priceBHigh = b.priceRange?.max || 0;
          return priceBHigh - priceAHigh;
        case "distance":
          if (userLocation) {
            const distA = getDistance(userLocation, { lat: a.lat, lng: a.lng });
            const distB = getDistance(userLocation, { lat: b.lat, lng: b.lng });
            return distA - distB;
          }
          return 0;
        default:
          return 0;
      }
    });

    setFilteredCourts(result);
  }, [courts, priceRange, typeFilter, sortOption, userLocation, searchQuery]);

  const getDistance = (userLoc, courtLoc) => {
    if (!userLoc || !courtLoc.lat || !courtLoc.lng) return Infinity;

    const R = 6371;
    const dLat = ((courtLoc.lat - userLoc.latitude) * Math.PI) / 180;
    const dLon = ((courtLoc.lng - userLoc.longitude) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((userLoc.latitude * Math.PI) / 180) *
        Math.cos((courtLoc.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const handleRefresh = () => {
    fetchCourts(true);
  };

  const openDetail = (court) => {
    navigation.navigate("CourtDetail", { courtId: court._id });
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="home-outline" size={64} color={AppColors.gray400} />
      <Text style={styles.emptyText}>{t("courtList.empty.title")}</Text>
      <Text style={styles.emptySubtext}>{t("courtList.empty.subtitle")}</Text>
    </View>
  );

  const renderNoResults = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="search-outline" size={64} color={AppColors.gray400} />
      <Text style={styles.emptyText}>{t("courtList.noResults.title")}</Text>
      <Text style={styles.emptySubtext}>
        {t("courtList.noResults.subtitle")}
      </Text>
    </View>
  );

  const renderError = () => (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={64} color={AppColors.error} />
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={() => fetchCourts()}
      >
        <LinearGradient
          colors={[AppColors.secondaryLight, AppColors.secondary]}
          style={styles.retryButtonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="reload" size={20} color={AppColors.white} />
          <Text style={styles.retryText}>{t("courtList.error.retry")}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AppColors.secondary} />
        <Text style={styles.loadingText}>{t("courtList.loading")}</Text>
      </View>
    );
  }

  if (error && courts.length === 0) {
    return renderError();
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
            <Ionicons name="arrow-back" size={24} color={AppColors.white} />
          </TouchableOpacity>
          <Text style={styles.title}>{t("courtList.title")}</Text>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setFilterVisible(true)}
          >
            <Ionicons name="filter" size={24} color={AppColors.white} />
            {(priceRange !== "0-999999" ||
              typeFilter !== "all" ||
              sortOption !== "rating") && <View style={styles.filterBadge} />}
          </TouchableOpacity>
        </LinearGradient>

        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color={AppColors.textSecondary}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder={t("courtList.search.placeholder")}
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

        {/* Featured Courts Section */}
        {featuredCourts.length > 0 && (
          <View style={styles.featuredSection}>
            <View style={styles.featuredHeader}>
              <Ionicons name="star" size={20} color={AppColors.warning} />
              <Text style={styles.featuredTitle}>
                {t("courtList.featured.title")}
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredScrollContent}
            >
              {featuredCourts.map((court) => (
                <TouchableOpacity
                  key={court._id || court.id}
                  style={styles.featuredCard}
                  onPress={() => openDetail(court)}
                  activeOpacity={0.8}
                >
                  <Image
                    source={{
                      uri:
                        court.images && court.images.length > 0
                          ? court.images[0]
                          : "https://placehold.co/120x120/cccccc/ffffff?text=No+Image",
                    }}
                    style={styles.featuredImage}
                  />
                  <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.7)"]}
                    style={styles.featuredOverlay}
                  >
                    <Text style={styles.featuredName} numberOfLines={1}>
                      {court.name}
                    </Text>
                    <View style={styles.featuredRating}>
                      <Ionicons
                        name="star"
                        size={14}
                        color={AppColors.warning}
                      />
                      <Text style={styles.featuredRatingText}>
                        {court.rating?.toFixed(1) || "N/A"}
                      </Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <FlatList
          data={filteredCourts}
          keyExtractor={(item) => item._id || item.id}
          contentContainerStyle={
            filteredCourts.length === 0 ? styles.emptyList : styles.list
          }
          renderItem={({ item }) => (
            <CourtCard item={item} onPress={openDetail} />
          )}
          ItemSeparatorComponent={() => (
            <View style={{ height: AppSizes.md }} />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[AppColors.secondary]}
              tintColor={AppColors.secondary}
            />
          }
          ListEmptyComponent={
            courts.length === 0 ? renderEmpty : renderNoResults
          }
          showsVerticalScrollIndicator={false}
        />

        <Modal
          visible={filterVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setFilterVisible(false)}
        >
          <View style={styles.modalWrapper}>
            <TouchableOpacity
              style={styles.modalBackdrop}
              activeOpacity={1}
              onPress={() => setFilterVisible(false)}
            />
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {t("courtList.filter.title")}
                </Text>
                <TouchableOpacity onPress={() => setFilterVisible(false)}>
                  <Ionicons
                    name="close"
                    size={24}
                    color={AppColors.textPrimary}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.modalBody}>
                <Text style={styles.label}>
                  {t("courtList.filter.priceRange")}
                </Text>
                <Picker
                  selectedValue={priceRange}
                  onValueChange={setPriceRange}
                  style={styles.picker}
                >
                  <Picker.Item
                    label={t("courtList.filter.priceOptions.all")}
                    value="0-999999"
                  />
                  <Picker.Item
                    label={t("courtList.filter.priceOptions.under100k")}
                    value="0-100000"
                  />
                  <Picker.Item
                    label={t("courtList.filter.priceOptions.100kTo200k")}
                    value="100000-200000"
                  />
                  <Picker.Item
                    label={t("courtList.filter.priceOptions.over200k")}
                    value="200000-999999"
                  />
                </Picker>

                <Text style={styles.label}>
                  {t("courtList.filter.courtType")}
                </Text>
                <Picker
                  selectedValue={typeFilter}
                  onValueChange={setTypeFilter}
                  style={styles.picker}
                >
                  <Picker.Item
                    label={t("courtList.filter.typeOptions.all")}
                    value="all"
                  />
                  <Picker.Item
                    label={t("courtList.filter.typeOptions.indoor")}
                    value="indoor"
                  />
                  <Picker.Item
                    label={t("courtList.filter.typeOptions.outdoor")}
                    value="outdoor"
                  />
                </Picker>

                <Text style={styles.label}>{t("courtList.filter.sortBy")}</Text>
                <Picker
                  selectedValue={sortOption}
                  onValueChange={setSortOption}
                  style={styles.picker}
                >
                  <Picker.Item
                    label={t("courtList.filter.sortOptions.rating")}
                    value="rating"
                  />
                  <Picker.Item
                    label={t("courtList.filter.sortOptions.priceLow")}
                    value="price_low"
                  />
                  <Picker.Item
                    label={t("courtList.filter.sortOptions.priceHigh")}
                    value="price_high"
                  />
                  {userLocation && (
                    <Picker.Item
                      label={t("courtList.filter.sortOptions.nearest")}
                      value="distance"
                    />
                  )}
                </Picker>
              </View>

              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.resetButton}
                  onPress={() => {
                    setPriceRange("0-999999");
                    setTypeFilter("all");
                    setSortOption("rating");
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.resetText}>
                    {t("courtList.filter.reset")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.applyButton}
                  onPress={() => setFilterVisible(false)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={[AppColors.secondaryLight, AppColors.secondary]}
                    style={styles.applyButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.applyText}>
                      {t("courtList.filter.apply")}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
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
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: AppColors.error,
    borderRadius: AppSizes.radiusFull,
    width: 8,
    height: 8,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    marginHorizontal: AppSizes.lg,
    marginTop: AppSizes.md,
    marginBottom: AppSizes.sm,
    borderRadius: AppSizes.radiusMd,
    paddingHorizontal: AppSizes.md,
    paddingVertical: AppSizes.sm,
    shadowColor: "#000",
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
  featuredSection: {
    marginHorizontal: AppSizes.lg,
    marginBottom: AppSizes.md,
  },
  featuredHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: AppSizes.sm,
    gap: AppSizes.xs,
  },
  featuredTitle: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
  },
  featuredScrollContent: {
    paddingRight: AppSizes.lg,
  },
  featuredCard: {
    width: 140,
    height: 120,
    marginRight: AppSizes.md,
    borderRadius: AppSizes.radiusLg,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  featuredImage: {
    width: "100%",
    height: "100%",
    borderRadius: AppSizes.radiusLg,
  },
  featuredOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: AppSizes.sm,
    justifyContent: "flex-end",
  },
  featuredName: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.white,
    marginBottom: AppSizes.xs,
  },
  featuredRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  featuredRatingText: {
    color: AppColors.warning,
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.semiBold,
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
  cardTouchable: {
    flexDirection: "row",
    alignItems: "center",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: AppSizes.radiusMd,
    marginRight: AppSizes.md,
    borderWidth: 2,
    borderColor: AppColors.primary,
  },
  cardBody: {
    flex: 1,
  },
  name: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.xs,
  },
  address: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginBottom: AppSizes.sm,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: AppSizes.xs,
  },
  courtInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    color: AppColors.secondary,
    fontWeight: AppFonts.bold,
    fontSize: AppFonts.md,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rating: {
    color: AppColors.warning,
    fontWeight: AppFonts.semiBold,
    fontSize: AppFonts.sm,
  },
  courtType: {
    color: AppColors.textSecondary,
    fontSize: AppFonts.sm,
  },
  totalCourts: {
    color: AppColors.textSecondary,
    fontSize: AppFonts.sm,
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
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 80,
    paddingHorizontal: AppSizes.xl,
  },
  errorText: {
    fontSize: AppFonts.md,
    color: AppColors.error,
    marginTop: AppSizes.md,
    textAlign: "center",
    marginBottom: AppSizes.lg,
  },
  retryButton: {
    borderRadius: AppSizes.radiusMd,
    overflow: "hidden",
  },
  retryButtonGradient: {
    flexDirection: "row",
    paddingVertical: AppSizes.sm,
    paddingHorizontal: AppSizes.lg,
    alignItems: "center",
    justifyContent: "center",
    gap: AppSizes.xs,
  },
  retryText: {
    color: AppColors.white,
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
  },
  modalWrapper: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: AppSizes.radiusXl,
    borderTopRightRadius: AppSizes.radiusXl,
    maxHeight: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray200,
  },
  modalTitle: {
    fontSize: AppFonts.xl,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
  },
  modalBody: {
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
  },
  label: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.sm,
    marginTop: AppSizes.md,
  },
  picker: {
    backgroundColor: AppColors.gray100,
    borderRadius: AppSizes.radiusMd,
    marginBottom: AppSizes.xs,
  },
  modalFooter: {
    flexDirection: "row",
    gap: AppSizes.md,
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    borderTopWidth: 1,
    borderTopColor: AppColors.gray200,
  },
  resetButton: {
    flex: 1,
    paddingVertical: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    borderWidth: 1.5,
    borderColor: AppColors.secondary,
    backgroundColor: AppColors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  resetText: {
    color: AppColors.secondary,
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
  },
  applyButton: {
    flex: 1,
    borderRadius: AppSizes.radiusMd,
    overflow: "hidden",
  },
  applyButtonGradient: {
    paddingVertical: AppSizes.md,
    alignItems: "center",
    justifyContent: "center",
  },
  applyText: {
    color: AppColors.white,
    fontSize: AppFonts.md,
    fontWeight: AppFonts.bold,
  },
});
