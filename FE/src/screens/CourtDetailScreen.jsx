import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppColors } from '../constants/theme';
import { getCourtById, getCourtAvailability } from '../services/courtService';
import { useTranslation } from 'react-i18next';

export default function CourtDetailScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { courtId } = route.params || {};

  const [court, setCourt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (courtId) {
      fetchCourtDetails();
    }
  }, [courtId]);

  const fetchCourtDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const courtData = await getCourtById(courtId);
      setCourt(courtData.court);
    } catch (err) {
      console.error('Error fetching court details:', err);
      setError(t("courtDetail.error.load"));
      Alert.alert(t("common.error"), t("courtDetail.error.loadAlert"));
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (priceRange) => {
    if (!priceRange) return t("courtDetail.contact");
    const min = priceRange.min || 0;
    const max = priceRange.max || 0;
    if (min === max) return `${min.toLocaleString()}đ${t("courtDetail.perHour")}`;
    return `${min.toLocaleString()}đ - ${max.toLocaleString()}đ${t("courtDetail.perHour")}`;
  };

  const formatOperatingHours = (openingHours) => {
    if (!openingHours || openingHours.length === 0) return t("courtDetail.noInfo");

    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const schedule = openingHours.find(h => h.dayOfWeek === new Date().getDay());

    if (schedule && schedule.isOpen) {
      return `${schedule.openTime} - ${schedule.closeTime}`;
    }

    return t("courtDetail.closed");
  };

  const handleBookSlot = () => {
    // Navigate to slot booking or create slot for this court
    navigation.navigate('PostSlotScreen', { court });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AppColors.primary || '#0D9488'} />
        <Text style={styles.loadingText}>{t("courtDetail.loading")}</Text>
      </View>
    );
  }

  if (error || !court) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error || t("courtDetail.error.notFound")}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchCourtDetails}>
          <Text style={styles.retryText}>{t("courtDetail.error.retry")}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>{t("courtDetail.error.back")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const primaryImage = court.images && court.images.length > 0
    ? court.images[0]
    : 'https://placehold.co/400x250/cccccc/ffffff?text=No+Image';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {court.name}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Court Images */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: primaryImage }} style={styles.mainImage} />
          {court.images && court.images.length > 1 && (
            <View style={styles.imageThumbnails}>
              {court.images.slice(1, 4).map((image, index) => (
                <Image key={index} source={{ uri: image }} style={styles.thumbnail} />
              ))}
            </View>
          )}
        </View>

        {/* Court Info */}
        <View style={styles.infoContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.courtName}>{court.name}</Text>
            <View style={styles.ratingContainer}>
              <Text style={styles.rating}>⭐ {court.rating?.toFixed(1) || t("courtDetail.rating")}</Text>
              <Text style={styles.reviewCount}>
                ({court.totalReviews || 0} {t("courtDetail.reviews")})
              </Text>
            </View>
          </View>

          <Text style={styles.address}>
            📍 {court.address}
          </Text>

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{t("courtDetail.labels.price")}</Text>
              <Text style={styles.detailValue}>{formatPrice(court.priceRange)}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{t("courtDetail.labels.type")}</Text>
              <Text style={styles.detailValue}>
                {court.type === 'indoor' ? `🏠 ${t("courtDetail.courtType.indoor")}` : `🌳 ${t("courtDetail.courtType.outdoor")}`}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{t("courtDetail.labels.courts")}</Text>
              <Text style={styles.detailValue}>{court.totalCourts} {t("courtDetail.courts")}</Text>
            </View>
          </View>

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{t("courtDetail.labels.hours")}</Text>
              <Text style={styles.detailValue}>{formatOperatingHours(court.openingHours)}</Text>
            </View>
            {court.phoneNumber && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t("courtDetail.labels.phone")}</Text>
                <Text style={styles.detailValue}>{court.phoneNumber}</Text>
              </View>
            )}
          </View>

          {/* Amenities */}
          {court.amenities && court.amenities.length > 0 && (
            <View style={styles.amenitiesSection}>
              <Text style={styles.sectionTitle}>{t("courtDetail.sections.amenities")}</Text>
              <View style={styles.amenitiesContainer}>
                {court.amenities.map((amenity, index) => (
                  <View key={index} style={styles.amenityTag}>
                    <Text style={styles.amenityText}>{amenity}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Description */}
          {court.description && (
            <View style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>{t("courtDetail.sections.description")}</Text>
              <Text style={styles.description}>{court.description}</Text>
            </View>
          )}

          {/* Owner Info */}
          {court.owner && (
            <View style={styles.ownerSection}>
              <Text style={styles.sectionTitle}>{t("courtDetail.sections.owner")}</Text>
              <View style={styles.ownerInfo}>
                <Image
                  source={{ uri: court.owner.avatar || 'https://placehold.co/48x48/cccccc/ffffff?text=Avatar' }}
                  style={styles.ownerAvatar}
                />
                <View style={styles.ownerDetails}>
                  <Text style={styles.ownerName}>{court.owner.username || 'N/A'}</Text>
                  <Text style={styles.ownerContact}>{court.owner.email || ''}</Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.bookButton} onPress={handleBookSlot}>
          <Text style={styles.bookButtonText}>{t("courtDetail.bookButton")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    backgroundColor: '#fff',
    padding: 16,
  },
  mainImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  imageThumbnails: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  thumbnail: {
    width: 80,
    height: 60,
    borderRadius: 8,
  },
  infoContainer: {
    backgroundColor: '#fff',
    marginTop: 8,
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  courtName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    flex: 1,
    marginRight: 12,
  },
  ratingContainer: {
    alignItems: 'flex-end',
  },
  rating: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFA500',
  },
  reviewCount: {
    fontSize: 12,
    color: '#717182',
    marginTop: 2,
  },
  address: {
    fontSize: 14,
    color: '#717182',
    marginBottom: 16,
  },
  detailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#717182',
    marginRight: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
  },
  amenitiesSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  amenityTag: {
    backgroundColor: '#F0FDFA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  amenityText: {
    fontSize: 12,
    color: AppColors.primary || '#0D9488',
    fontWeight: '500',
  },
  descriptionSection: {
    marginTop: 16,
  },
  description: {
    fontSize: 14,
    color: '#717182',
    lineHeight: 20,
  },
  ownerSection: {
    marginTop: 16,
  },
  ownerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  ownerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  ownerDetails: {
    flex: 1,
  },
  ownerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  ownerContact: {
    fontSize: 14,
    color: '#717182',
    marginTop: 2,
  },
  bottomBar: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  bookButton: {
    backgroundColor: AppColors.primary || '#0D9488',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
    marginBottom: 12,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
  backText: {
    color: AppColors.primary || '#0D9488',
    fontSize: 16,
    fontWeight: '600',
  },
});