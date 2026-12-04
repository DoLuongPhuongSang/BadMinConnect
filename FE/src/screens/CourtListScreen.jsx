import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppColors } from '../constants/theme';

const courts = [
  {
    id: '1',
    name: 'Sân Cầu Lông Phú Thọ',
    address: '123 Đường 3/2, Phường 12, Quận 10, TP.HCM',
    price: '80,000đ/giờ',
    time: '19:00 - 21:00',
    image: 'https://placehold.co/96x96',
  },
  {
    id: '2',
    name: 'Sân Tân Bình Premium',
    address: '45 Trần Văn Ơn, Tân Bình, TP.HCM',
    price: '120,000đ/giờ',
    time: '20:00 - 22:00',
    image: 'https://placehold.co/96x96',
  },
  {
    id: '3',
    name: 'Sân Quận 11',
    address: '789 Lê Đại Hành, Quận 11, TP.HCM',
    price: '70,000đ/giờ',
    time: '08:00 - 10:00',
    image: 'https://placehold.co/96x96',
  },
];

const CourtCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={() => onPress(item)}>
    <Image source={{ uri: item.image }} style={styles.image} />
    <View style={styles.cardBody}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.address} numberOfLines={2}>
        {item.address}
      </Text>
      <View style={styles.row}>
        <Text style={styles.price}>{item.price}</Text>
        <Text style={styles.time}>{item.time}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

export default function CourtListScreen() {
  const navigation = useNavigation();

  const openDetail = (court) => {
    // Navigate to SlotDetail (re-using detail screen). Pass court as param.
    navigation.navigate('SlotDetail', { court });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Danh sách sân cầu lông</Text>

      <FlatList
        data={courts}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <CourtCard item={item} onPress={openDetail} />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />
    </View>
  );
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
  },
  price: {
    color: AppColors.primary || '#0D9488',
    fontWeight: '600',
  },
  time: {
    color: '#717182',
    fontSize: 13,
  },
});
