import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Picker } from '@react-native-picker/picker';
import { AppColors } from '../constants/theme';
import { getCourts, getCourtsOnMap } from '../services/courtService';
import * as Location from 'expo-location';
import { useTranslation } from 'react-i18next';

const CourtCard = ({ item, onPress }) => {
  const { t } = useTranslation();

  // Format price display
  const formatPrice = (priceRange) => {
    if (!priceRange) return t("courtList.contact");
    const min = priceRange.min || 0;
    const max = priceRange.max || 0;
    if (min === max) return `${min.toLocaleString()}đ${t("courtList.perHour")}`;
    return `${min.toLocaleString()}đ - ${max.toLocaleString()}đ${t("courtList.perHour")}`;
  };

  // Get primary image or fallback
  const imageUri = item.images && item.images.length > 0
    ? item.images[0]
    : 'https://placehold.co/96x96/cccccc/ffffff?text=No+Image';

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(item)}>
      <Image source={{ uri: imageUri }} style={styles.image} />
      <View style={styles.cardBody}>
        <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.address} numberOfLines={2}>
          {item.address}
        </Text>
        <View style={styles.row}>
          <Text style={styles.price}>{formatPrice(item.priceRange)}</Text>
          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>⭐ {item.rating?.toFixed(1) || t("courtList.rating")}</Text>
          </View>
        </View>
        <View style={styles.courtInfo}>
          <Text style={styles.courtType}>
            {item.type === 'indoor' ? `🏠 ${t("courtList.courtType.indoor")}` : `🌳 ${t("courtList.courtType.outdoor")}`}
          </Text>
          <Text style={styles.totalCourts}>
            {item.totalCourts} {t("courtList.courts")}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function CourtListScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [courts, setCourts] = useState([]);
  const [filteredCourts, setFilteredCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Filter states
  const [filterVisible, setFilterVisible] = useState(false);
  const [priceRange, setPriceRange] = useState("0-999999");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortOption, setSortOption] = useState("rating");
  const [userLocation, setUserLocation] = useState(null);

  // Get user location
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const current = await Location.getCurrentPositionAsync({});
          setUserLocation({
            latitude: current.coords.latitude,
            longitude: current.coords.longitude,
          });
        }
      } catch (error) {
        console.log('Location permission denied or error:', error);
      }
    })();
  }, []);

  // Fetch courts data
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
    } catch (err) {
      console.error('Error fetching courts:', err);
      setError(t("courtList.error.load"));
      Alert.alert(
        t("common.error"),
        t("courtList.error.loadWithNetwork"),
        [{ text: t("common.ok") }]
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCourts();
  }, []);

  // Apply filters and sorting
  useEffect(() => {
    let result = [...courts];

    // Price filter
    const [minPrice, maxPrice] = priceRange.split('-').map(Number);
    result = result.filter(court => {
      const courtPrice = court.priceRange?.max || court.priceRange?.min || 0;
      return courtPrice >= minPrice && courtPrice <= maxPrice;
    });

    // Type filter
    if (typeFilter !== 'all') {
      result = result.filter(court => court.type === typeFilter);
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortOption) {
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'price_low':
          const priceA = a.priceRange?.min || 0;
          const priceB = b.priceRange?.min || 0;
          return priceA - priceB;
        case 'price_high':
          const priceAHigh = a.priceRange?.max || 0;
          const priceBHigh = b.priceRange?.max || 0;
          return priceBHigh - priceAHigh;
        case 'distance':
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
  }, [courts, priceRange, typeFilter, sortOption, userLocation]);

  // Calculate distance between two points
  const getDistance = (userLoc, courtLoc) => {
    if (!userLoc || !courtLoc.lat || !courtLoc.lng) return Infinity;

    const R = 6371; // Earth's radius in km
    const dLat = (courtLoc.lat - userLoc.latitude) * Math.PI / 180;
    const dLon = (courtLoc.lng - userLoc.longitude) * Math.PI / 180;
    const a =
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(userLoc.latitude * Math.PI / 180) * Math.cos(courtLoc.lat * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const handleRefresh = () => {
    fetchCourts(true);
  };

  const openDetail = (court) => {
    // Navigate to court detail screen with court ID
    navigation.navigate('CourtDetail', { courtId: court._id });
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>{t("courtList.empty.title")}</Text>
      <Text style={styles.emptySubtext}>{t("courtList.empty.subtitle")}</Text>
    </View>
  );

  const renderError = () => (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={() => fetchCourts()}>
        <Text style={styles.retryText}>{t("courtList.error.retry")}</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AppColors.primary || '#0D9488'} />
        <Text style={styles.loadingText}>{t("courtList.loading")}</Text>
      </View>
    );
  }

  if (error && courts.length === 0) {
    return renderError();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t("courtList.title")}</Text>

      {/* Filter Header */}
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setFilterVisible(true)}
      >
        <Ionicons name="filter" size={20} color="#333" />
        <Text style={styles.filterText}>{t("courtList.filter.button")}</Text>
        {(priceRange !== "0-999999" || typeFilter !== "all" || sortOption !== "rating") && (
          <View style={styles.filterBadge}>
            <Text style={styles.filterBadgeText}>!</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Filter Modal */}
      <Modal visible={filterVisible} animationType="slide" transparent>
        <View style={styles.modalWrapper}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t("courtList.filter.title")}</Text>

            <Text style={styles.label}>{t("courtList.filter.priceRange")}</Text>
            <Picker
              selectedValue={priceRange}
              onValueChange={setPriceRange}
              style={styles.picker}
            >
              <Picker.Item label={t("courtList.filter.priceOptions.all")} value="0-999999" />
              <Picker.Item label={t("courtList.filter.priceOptions.under100k")} value="0-100000" />
              <Picker.Item label={t("courtList.filter.priceOptions.100kTo200k")} value="100000-200000" />
              <Picker.Item label={t("courtList.filter.priceOptions.over200k")} value="200000-999999" />
            </Picker>

            <Text style={styles.label}>{t("courtList.filter.courtType")}</Text>
            <Picker
              selectedValue={typeFilter}
              onValueChange={setTypeFilter}
              style={styles.picker}
            >
              <Picker.Item label={t("courtList.filter.typeOptions.all")} value="all" />
              <Picker.Item label={t("courtList.filter.typeOptions.indoor")} value="indoor" />
              <Picker.Item label={t("courtList.filter.typeOptions.outdoor")} value="outdoor" />
            </Picker>

            <Text style={styles.label}>{t("courtList.filter.sortBy")}</Text>
            <Picker
              selectedValue={sortOption}
              onValueChange={setSortOption}
              style={styles.picker}
            >
              <Picker.Item label={t("courtList.filter.sortOptions.rating")} value="rating" />
              <Picker.Item label={t("courtList.filter.sortOptions.priceLow")} value="price_low" />
              <Picker.Item label={t("courtList.filter.sortOptions.priceHigh")} value="price_high" />
              {userLocation && <Picker.Item label={t("courtList.filter.sortOptions.nearest")} value="distance" />}
            </Picker>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={() => {
                  setPriceRange("0-999999");
                  setTypeFilter("all");
                  setSortOption("rating");
                }}
              >
                <Text style={styles.resetText}>{t("courtList.filter.reset")}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => setFilterVisible(false)}
              >
                <Text style={styles.applyText}>{t("courtList.filter.apply")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <FlatList
        data={filteredCourts}
        keyExtractor={(item) => item._id || item.id}
        contentContainerStyle={filteredCourts.length === 0 ? styles.emptyList : styles.list}
        renderItem={({ item }) => (
          <CourtCard item={item} onPress={openDetail} />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[AppColors.primary || '#0D9488']}
            tintColor={AppColors.primary || '#0D9488'}
          />
        }
        ListEmptyComponent={courts.length === 0 ? renderEmpty : renderNoResults}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );

  function renderNoResults() {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{t("courtList.noResults.title")}</Text>
        <Text style={styles.emptySubtext}>{t("courtList.noResults.subtitle")}</Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0A0A0A',
    marginBottom: 12,
    alignSelf: 'center',
  },
  list: {
    paddingBottom: 24,
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 96,
    height: 96,
    borderRadius: 8,
    marginRight: 12,
  },
  cardBody: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0A0A0A',
    marginBottom: 4,
  },
  address: {
    fontSize: 13,
    color: '#717182',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  courtInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    color: AppColors.primary || '#0D9488',
    fontWeight: '600',
    fontSize: 14,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    color: '#FFA500',
    fontWeight: '600',
    fontSize: 13,
  },
  courtType: {
    color: '#717182',
    fontSize: 12,
  },
  totalCourts: {
    color: '#717182',
    fontSize: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#717182',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#717182',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#FF4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: AppColors.primary || '#0D9488',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  filterText: {
    marginLeft: 4,
    fontSize: 14,
    color: '#333',
  },
  filterBadge: {
    backgroundColor: AppColors.primary || '#0D9488',
    borderRadius: 10,
    width: 8,
    height: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  modalWrapper: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  picker: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
  },
  resetText: {
    color: '#666',
    fontWeight: '600',
  },
  applyButton: {
    flex: 1,
    backgroundColor: AppColors.primary || '#0D9488',
    paddingVertical: 12,
    borderRadius: 8,
    marginLeft: 10,
    alignItems: 'center',
  },
  applyText: {
    color: '#fff',
    fontWeight: '600',
  },
});
