import { SafeView } from '@/src/components';
import { Ionicons } from '@expo/vector-icons';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Court {
  id: string;
  name: string;
  location: string;
  rating: number;
  price: string;
  available: boolean;
  image: string;
}

const nearbyCourts: Court[] = [
  {
    id: '1',
    name: 'Sân cầu lông ABC',
    location: 'Quận 1, TP.HCM',
    rating: 4.5,
    price: '150.000đ/giờ',
    available: true,
    image: '🏓'
  },
  {
    id: '2',
    name: 'Badminton Center XYZ',
    location: 'Quận 7, TP.HCM',
    rating: 4.2,
    price: '120.000đ/giờ',
    available: true,
    image: '🏸'
  },
  {
    id: '3',
    name: 'Sân Thể Thao DEF',
    location: 'Quận Bình Thạnh',
    rating: 4.8,
    price: '180.000đ/giờ',
    available: false,
    image: '🏓'
  },
];

const vipCourts: Court[] = [
  {
    id: '4',
    name: 'VIP Court Premium',
    location: 'Quận 1, TP.HCM',
    rating: 4.9,
    price: '250.000đ/giờ',
    available: true,
    image: '🏆'
  },
  {
    id: '5',
    name: 'Elite Badminton Club',
    location: 'Quận 3, TP.HCM',
    rating: 4.7,
    price: '220.000đ/giờ',
    available: true,
    image: '🏅'
  },
];

export default function HomeScreen() {
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Ionicons key={i} name="star" size={14} color="#FFD700" />);
    }
    if (hasHalfStar) {
      stars.push(<Ionicons key="half" name="star-half" size={14} color="#FFD700" />);
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Ionicons key={`empty-${i}`} name="star-outline" size={14} color="#FFD700" />);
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
        <View style={styles.priceStatus}>
          <Text style={styles.price}>{court.price}</Text>
          <View style={styles.statusContainer}>
            <View style={[styles.statusDot, court.available && styles.statusDotAvailable]} />
            <Text style={[styles.statusText, court.available && styles.statusTextAvailable]}>
              {court.available ? 'Còn trống' : 'Đã đầy'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TouchableOpacity style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#666" />
            <Text style={styles.searchText}>Tìm kiếm sân cầu lông...</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionIcon}>
              <Ionicons name="calendar" size={24} color="#0066FF" />
            </View>
            <Text style={styles.actionText}>Đặt lịch</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionIcon}>
              <Ionicons name="map" size={24} color="#0066FF" />
            </View>
            <Text style={styles.actionText}>Sân gần nhất</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionIcon}>
              <Ionicons name="trophy" size={24} color="#0066FF" />
            </View>
            <Text style={styles.actionText}>Giải đấu</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionIcon}>
              <Ionicons name="people" size={24} color="#0066FF" />
            </View>
            <Text style={styles.actionText}>Tìm đối</Text>
          </TouchableOpacity>
        </View>

        {/* Nearby Courts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sân gần bạn</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          {nearbyCourts.map(renderCourtItem)}
        </View>

        {/* VIP Courts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sân VIP</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          {vipCourts.map(renderCourtItem)}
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
  searchContainer: {
    padding: 20,
    backgroundColor: '#FFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 8,
  },
  quickActions: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#FFF',
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#1A202C',
    textAlign: 'center',
    fontWeight: '500',
  },
  section: {
    marginTop: 8,
    backgroundColor: '#FFF',
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A202C',
  },
  seeAllText: {
    fontSize: 14,
    color: '#0066FF',
    fontWeight: '500',
  },
  courtCard: Platform.select({
    web: {
      backgroundColor: '#FFF',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      flexDirection: 'row',
      borderWidth: 1,
      borderColor: '#F0F0F0',
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
    },
    default: {
      backgroundColor: '#FFF',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      flexDirection: 'row',
      borderWidth: 1,
      borderColor: '#F0F0F0',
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
  priceStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0066FF',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B6B',
    marginRight: 4,
  },
  statusDotAvailable: {
    backgroundColor: '#4CAF50',
  },
  statusText: {
    fontSize: 12,
    color: '#FF6B6B',
  },
  statusTextAvailable: {
    color: '#4CAF50',
  },
});