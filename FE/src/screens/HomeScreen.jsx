import React from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppColors } from "../constants/theme";

const HomeScreen = ({ navigation }) => {
  const categories = [
    { id: 1, title: "Slot vãng lai", color: "#E8FF38", borderColor: "#DEDE32" },
    { id: 2, title: "Sân cầu lông", color: "#7EFF4F", borderColor: "#00A71F" },
    { id: 3, title: "Nhóm cầu lông", color: "#5990FF", borderColor: "#002687", route: "PlayerListScreen" }, // Thêm route
  ];

  const nearbySlots = [
    "123/45 Đường Nguyễn Văn Linh, Phường 10, Quận 7, Thành phố Hồ Chí Minh",
    "Lô A2-11 KDC Vạn Phúc, Đại lộ Phạm Văn Đồng, Phường Hiệp Bình Phước, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",
    "Số 99 Đường Lê Lợi, Phường Hải Châu 1, Quận Hải Châu, Thành phố Đà Nẵng",
  ];

  const vipSlots = [
    "123/45 Đường Nguyễn Văn Linh, Phường 10, Quận 7, Thành phố Hồ Chí Minh",
    "Lô A2-11 KDC Vạn Phúc, Đại lộ Phạm Văn Đồng, Phường Hiệp Bình Phước, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",
    "Số 99 Đường Lê Lợi, Phường Hải Châu 1, Quận Hải Châu, Thành phố Đà Nẵng",
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={{ uri: "https://placehold.co/61x61" }}
          style={styles.logo}
        />
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Tìm kiếm"
            style={styles.searchInput}
            placeholderTextColor="#BABABA"
          />
        </View>
        <TouchableOpacity style={styles.headerIcon}>
          <Ionicons name="notifications-outline" size={21} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Categories */}
        <View style={styles.categoriesContainer}>
          {categories.map((category) => (
            <TouchableOpacity 
              key={category.id} 
              style={styles.categoryButton}
              onPress={() => category.route ? navigation.navigate(category.route) : null} // Thêm điều hướng
            >
              <View
                style={[
                  styles.categoryCircle,
                  { backgroundColor: category.color, borderColor: category.borderColor },
                ]}
              >
                <Image
                  source={{ uri: "https://placehold.co/50x50" }}
                  style={styles.categoryIcon}
                />
              </View>
              <Text style={styles.categoryText}>{category.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Nearby Slots Section */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Slot vãng lai sân ở gần</Text>
          </TouchableOpacity>
          <View style={styles.locationList}>
            {nearbySlots.map((location, index) => (
              <View key={index}>
                <TouchableOpacity
                  style={styles.locationItem}
                  onPress={() => navigation.navigate('SlotDetail')}
                >
                  <Image
                    source={{ uri: "https://placehold.co/20x20" }}
                    style={styles.locationIcon}
                  />
                  <Text style={styles.locationText}>{location}</Text>
                </TouchableOpacity>
                {index < nearbySlots.length - 1 && <View style={styles.separator} />}
              </View>
            ))}
          </View>
        </View>

        {/* VIP Slots Section */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Slot đăng tin vip</Text>
          </TouchableOpacity>
          <View style={styles.locationList}>
            {vipSlots.map((location, index) => (
              <View key={index}>
                <TouchableOpacity
                  style={styles.locationItem}
                  onPress={() => navigation.navigate('SlotDetail')}
                >
                  <Image
                    source={{ uri: "https://placehold.co/20x20" }}
                    style={styles.locationIcon}
                  />
                  <Text style={styles.locationText}>{location}</Text>
                </TouchableOpacity>
                {index < vipSlots.length - 1 && <View style={styles.separator} />}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: AppColors.secondaryLight,
  },
  logo: {
    width: 61,
    height: 61,
    marginRight: 10,
  },
  searchContainer: {
    flex: 1,
    marginHorizontal: 10,
  },
  searchInput: {
    height: 40,
    backgroundColor: AppColors.white,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#B5B5B5",
    paddingHorizontal: 15,
    fontSize: 13,
    color: "#BABABA",
  },
  headerIcon: {
    width: 21,
    height: 21,
  },
  scrollView: {
    flex: 1,
  },
  categoriesContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  categoryButton: {
    alignItems: "center",
  },
  categoryCircle: {
    width: 85,
    height: 85,
    borderRadius: 42.5,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.85,
  },
  categoryIcon: {
    width: 50,
    height: 50,
  },
  categoryText: {
    marginTop: 10,
    fontSize: 11,
    fontWeight: "900",
    color: AppColors.textPrimary,
    textAlign: "center",
  },
  section: {
    marginHorizontal: 17,
    marginBottom: 20,
    backgroundColor: AppColors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.black,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  sectionHeader: {
    backgroundColor: AppColors.secondaryLight,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.black,
    paddingVertical: 8,
    paddingHorizontal: 15,
    alignSelf: "flex-start",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "900",
    color: AppColors.textPrimary,
  },
  locationList: {
    paddingHorizontal: 10,
  },
  locationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  locationIcon: {
    width: 20,
    height: 20,
    marginRight: 15,
  },
  locationText: {
    flex: 1,
    fontSize: 11,
    fontWeight: "900",
    color: AppColors.textPrimary,
    lineHeight: 14,
  },
  separator: {
    height: 1,
    backgroundColor: AppColors.black,
    marginLeft: 35,
  },
});
