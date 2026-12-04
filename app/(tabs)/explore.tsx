import { Input, SafeView } from '@/src/components';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Court {
  id: string;
  name: string;
  location: string;
  rating: number;
  price: string;
  distance: string;
  image: string;
}

const mockCourts: Court[] = [
  {
    id: '1',
    name: 'Sân cầu lông ABC',
    location: 'Quận 1, TP.HCM',
    rating: 4.5,
    price: '150.000đ/giờ',
    distance: '2.1 km',
    image: '🏓'
  },
  {
    id: '2',
    name: 'Badminton Center XYZ',
    location: 'Quận 7, TP.HCM',
    rating: 4.2,
    price: '120.000đ/giờ',
    distance: '3.5 km',
    image: '🏸'
  },
  {
    id: '3',
    name: 'Sân Thể Thao DEF',
    location: 'Quận Bình Thạnh',
    rating: 4.8,
    price: '180.000đ/giờ',
    distance: '1.8 km',
    image: '🏓'
  },
];

export default function ExploreScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Ionicons key={i} name="star" size={16} color="#FFD700" />);
    }
    if (hasHalfStar) {
      stars.push(<Ionicons key="half" name="star-half" size={16} color="#FFD700" />);
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Ionicons key={`empty-${i}`} name="star-outline" size={16} color="#FFD700" />);
    }

    return stars;
  };

  const renderCourtItem = (court: Court) => (
    <TouchableOpacity key={court.id} style={styles.courtCard}>
      <View style={styles.courtImage}>
        <Text style={styles.emoji}>{court.image}</Text>
      </View>
      <View style={styles.courtInfo}>
        <Text style={styles.courtName}>{court.name}</Text>
        <Text style={styles.courtLocation}>{court.location}</Text>
        <View style={styles.ratingContainer}>
          {renderStars(court.rating)}
          <Text style={styles.ratingText}>{court.rating}</Text>
        </View>
        <View style={styles.priceDistance}>
          <Text style={styles.price}>{court.price}</Text>
          <Text style={styles.distance}>{court.distance}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Search Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Tìm kiếm sân cầu</Text>
          <Text style={styles.subtitle}>Khám phá sân cầu lông gần bạn</Text>
        </View>

        {/* Search Input */}
        <View style={styles.searchContainer}>
          <Input
            placeholder="Tìm kiếm theo tên, địa điểm..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon="search"
          />
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
            {['Tất cả', 'Gần nhất', 'Giá rẻ', 'Đánh giá cao', 'VIP'].map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterChip,
                  selectedFilter === filter.toLowerCase() && styles.filterChipActive
                ]}
                onPress={() => setSelectedFilter(filter.toLowerCase())}
              >
                <Text style={[
                  styles.filterText,
                  selectedFilter === filter.toLowerCase() && styles.filterTextActive
                ]}>
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Results */}
        <View style={styles.resultsContainer}>
          <Text style={styles.resultsTitle}>Sân cầu lông ({mockCourts.length})</Text>
          {mockCourts.map(renderCourtItem)}
        </View>
      </ScrollView>
    </SafeView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    backgroundColor: '#FFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  searchContainer: {
    padding: 20,
    backgroundColor: '#FFF',
  },
  filtersContainer: {
    backgroundColor: '#FFF',
    paddingVertical: 16,
  },
  filtersScroll: {
    paddingHorizontal: 20,
  },
  filterChip: {
    backgroundColor: '#F5F7FA',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
  },
  filterChipActive: {
    backgroundColor: '#0066FF',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#FFF',
  },
  resultsContainer: {
    padding: 20,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 16,
  },
  courtCard: Platform.select({
    web: {
      backgroundColor: '#FFF',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      flexDirection: 'row',
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
    },
    default: {
      backgroundColor: '#FFF',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      flexDirection: 'row',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
  }) as any,
  courtImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  emoji: {
    fontSize: 30,
  },
  courtInfo: {
    flex: 1,
  },
  courtName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 4,
  },
  courtLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 14,
    color: '#1A202C',
    marginLeft: 4,
  },
  priceDistance: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0066FF',
  },
  distance: {
    fontSize: 12,
    color: '#666',
  },
});
