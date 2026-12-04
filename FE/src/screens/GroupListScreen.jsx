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

const groups = [
  {
    id: 'g1',
    name: 'Nhóm Cầu Lông Sài Gòn Chill',
    members: 24,
    location: 'Quận 1, TP.HCM',
    level: 'Intermediate',
    image: 'https://placehold.co/96x96',
  },
  {
    id: 'g2',
    name: 'Hobby Badminton - Tân Bình',
    members: 12,
    location: 'Tân Bình, TP.HCM',
    level: 'Beginner',
    image: 'https://placehold.co/96x96',
  },
  {
    id: 'g3',
    name: 'Đội Cầu Lông Phú Nhuận',
    members: 8,
    location: 'Phú Nhuận, TP.HCM',
    level: 'Advanced',
    image: 'https://placehold.co/96x96',
  },
];

const GroupCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={() => onPress(item)}>
    <Image source={{ uri: item.image }} style={styles.image} />
    <View style={styles.cardBody}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.meta}>{item.location} • {item.level}</Text>
      <View style={styles.row}>
        <Text style={styles.members}>{item.members} thành viên</Text>
        <Text style={styles.join}>Xem thành viên</Text>
      </View>
    </View>
  </TouchableOpacity>
);

export default function GroupListScreen() {
  const navigation = useNavigation();

  const openGroup = (group) => {
    // Navigate to the PlayerList screen and pass group as param
    navigation.navigate('PlayerListScreen', { group });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Danh sách nhóm cầu lông</Text>

      <FlatList
        data={groups}
        keyExtractor={(g) => g.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <GroupCard item={item} onPress={openGroup} />}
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
  list: { paddingBottom: 24 },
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
  image: { width: 72, height: 72, borderRadius: 8, marginRight: 12 },
  cardBody: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: '#0A0A0A', marginBottom: 4 },
  meta: { fontSize: 13, color: '#717182', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  members: { color: AppColors.primary || '#0D9488', fontWeight: '600' },
  join: { color: '#717182', fontSize: 13 },
});
