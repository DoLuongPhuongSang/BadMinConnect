import React from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Header } from '@/components/header';

interface Court {
  id: string;
  name: string;
  address: string;
}

export default function HomeScreen() {
  const nearbySlots: Court[] = [
    { id: '1', name: 'Sân Cầu Lông Phương Nam', address: '123 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh' },
    { id: '2', name: 'CLB Cầu Lông Saigon', address: '456 Lê Văn Việt, Quận 9, TP. Hồ Chí Minh' },
    { id: '3', name: 'Sân Vận Động Rạch Miễu', address: '789 Võ Văn Kiệt, Quận 5, TP. Hồ Chí Minh' },
  ];

  const vipSlots: Court[] = [
    { id: '4', name: 'Sân Cầu Lông Olympic', address: '321 Trường Chinh, Quận Tân Bình, TP. Hồ Chí Minh' },
    { id: '5', name: 'Arena Badminton Center', address: '654 Nguyễn Thị Minh Khai, Quận 3, TP. Hồ Chí Minh' },
    { id: '6', name: 'CLB Cầu Lông Tân Phú', address: '987 Lũy Bán Bích, Quận Tân Phú, TP. Hồ Chí Minh' },
  ];

  const renderCourtItem = (court: Court, isLast: boolean) => (
    <View key={court.id}>
      <TouchableOpacity style={styles.courtItem}>
        <View style={styles.courtIcon}>
          <Ionicons name="location" size={24} color="#16A34A" />
        </View>
        <View style={styles.courtInfo}>
          <Text style={styles.courtName}>{court.name}</Text>
          <Text style={styles.courtAddress}>{court.address}</Text>
        </View>
      </TouchableOpacity>
      {!isLast && <View style={styles.divider} />}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm"
              placeholderTextColor="#A1A1A1"
            />
            <Ionicons name="search-outline" size={20} color="#A1A1A1" style={styles.searchIcon} />
          </View>

          {/* Tab Navigation */}
          <View style={styles.tabContainer}>
            <TouchableOpacity style={styles.tabActive}>
              <Ionicons name="home" size={15} color="white" />
              <Text style={styles.tabActiveText}>Trang chủ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabInactive}>
              <Ionicons name="map-outline" size={18} color="#525252" />
              <Text style={styles.tabInactiveText}>Map</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabInactive}>
              <Ionicons name="person-outline" size={17} color="#525252" />
              <Text style={styles.tabInactiveText}>Cá nhân</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabInactive}>
              <Ionicons name="settings-outline" size={18} color="#525252" />
              <Text style={styles.tabInactiveText}>Cài đặt</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionItem}>
              <LinearGradient
                colors={['#16A34A', '#22C55E']}
                style={styles.actionButton}
              >
                <Ionicons name="calendar" size={32} color="white" />
              </LinearGradient>
              <Text style={styles.actionText}>Slot vãng lai</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem}>
              <LinearGradient
                colors={['#065F46', '#16A34A']}
                style={styles.actionButton}
              >
                <Ionicons name="location" size={32} color="white" />
              </LinearGradient>
              <Text style={styles.actionText}>Sân cầu lông</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem}>
              <LinearGradient
                colors={['#22C55E', '#4ADE80']}
                style={styles.actionButton}
              >
                <Ionicons name="people" size={32} color="white" />
              </LinearGradient>
              <Text style={styles.actionText}>Nhóm cầu lông</Text>
            </TouchableOpacity>
          </View>

          {/* Nearby Slots Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Slot vãng lai sân ở gần</Text>
              <TouchableOpacity>
                <Text style={styles.seeAllText}>Xem tất cả</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.courtList}>
              {nearbySlots.map((court, index) => 
                renderCourtItem(court, index === nearbySlots.length - 1)
              )}
            </View>
          </View>

          {/* VIP Slots Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Slot đăng tin VIP</Text>
              <TouchableOpacity>
                <Text style={styles.seeAllText}>Xem tất cả</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.courtList}>
              {vipSlots.map((court, index) => 
                renderCourtItem(court, index === vipSlots.length - 1)
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8F7',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 24,
  },
  searchContainer: {
    position: 'relative',
    height: 48,
  },
  searchInput: {
    height: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 16,
    paddingLeft: 16,
    paddingRight: 48,
    fontSize: 16,
    fontFamily: 'Arimo',
    color: '#171717',
    borderWidth: 1,
    borderColor: '#E6E9E7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
  searchIcon: {
    position: 'absolute',
    right: 16,
    top: 14,
  },
  tabContainer: {
    flexDirection: 'row',
    gap: 8,
    height: 44,
  },
  tabActive: {
    flex: 1,
    backgroundColor: '#16A34A',
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 4,
  },
  tabActiveText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Arimo',
  },
  tabInactive: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.50)',
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  tabInactiveText: {
    color: '#525252',
    fontSize: 14,
    fontFamily: 'Arimo',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
    paddingTop: 16,
  },
  actionItem: {
    width: 96,
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.20,
    shadowRadius: 24,
    elevation: 8,
  },
  actionText: {
    color: '#404040',
    fontSize: 14,
    fontFamily: 'Arimo',
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 1,
    borderWidth: 1,
    borderColor: '#E6E9E7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 4,
  },
  sectionHeader: {
    height: 56,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#171717',
    fontSize: 16,
    fontFamily: 'Arimo',
  },
  seeAllText: {
    color: '#16A34A',
    fontSize: 14,
    fontFamily: 'Arimo',
  },
  courtList: {
    paddingHorizontal: 8,
  },
  courtItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  courtIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  courtInfo: {
    flex: 1,
    marginLeft: 24,
    gap: 4,
  },
  courtName: {
    color: '#171717',
    fontSize: 16,
    fontFamily: 'Arimo',
  },
  courtAddress: {
    color: '#737373',
    fontSize: 14,
    fontFamily: 'Arimo',
    lineHeight: 22.75,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5E5',
    opacity: 0.5,
    marginHorizontal: 20,
  },
});
