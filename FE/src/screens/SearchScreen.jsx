import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
} from "react-native";
import * as Location from "expo-location";
import { Picker } from "@react-native-picker/picker";
import Ionicons from "react-native-vector-icons/Ionicons";
import { COURT_URL } from "../config/api.config";

// Conditionally import react-native-maps only on native platforms
let MapView, Marker;
if (Platform.OS !== "web") {
  const Maps = require("react-native-maps");
  MapView = Maps.default;
  Marker = Maps.Marker;
}

export default function SearchScreen() {
  const [courts, setCourts] = useState([]);
  const [filteredCourts, setFilteredCourts] = useState([]);
  const [priceRange, setPriceRange] = useState("0-300000");
  const [timeFilter, setTimeFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortOption, setSortOption] = useState("rating");
  const [userLocation, setUserLocation] = useState(null);
  const [filterVisible, setFilterVisible] = useState(false);

  // Lấy vị trí
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Lỗi", "Không thể lấy vị trí người dùng");
        return;
      }
      const current = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });
    })();
  }, []);

  // Lấy dữ liệu sân
  useEffect(() => {
    fetch(COURT_URL)
      .then((res) => res.json())
      .then((data) => {
        const formatted = data
          .map((c) => ({
            ...c,
            id: c.id || c._id,
            lat: Number(c.lat),
            lng: Number(c.lng),
            price: Number(String(c.price).trim()),
            rating: Number(c.rating),
          }))
          .filter((c) => c.lat && c.lng);
        setCourts(formatted);
        setFilteredCourts(formatted);
      })
      .catch((err) => console.log("Fetch error:", err));
  }, []);

  // Lọc dữ liệu
  useEffect(() => {
    let result = [...courts];

    // Price
    const [minPrice, maxPrice] = priceRange.split("-").map(Number);

    // Nếu minPrice = 0 => bao gồm minPrice
    // Nếu minPrice > 0 => chỉ lấy giá lớn hơn minPrice
    result = result.filter((c) => {
      if (minPrice === 0) return c.price >= minPrice && c.price <= maxPrice;
      return c.price > minPrice && c.price <= maxPrice;
    });

    // Time
    const TIME_RANGES = {
      morning: [5, 12],
      afternoon: [12, 18],
      night: [18, 23],
    };
    if (timeFilter !== "all") {
      const [filterStart, filterEnd] = TIME_RANGES[timeFilter];
      result = result.filter((c) => {
        const openHour = Number(c.open?.split(":")[0]);
        const closeHour = Number(c.close?.split(":")[0]);
        return openHour < filterEnd && closeHour > filterStart;
      });
    }

    // Type
    if (typeFilter !== "all") {
      result = result.filter((c) => c.type === typeFilter);
    }

    // Sort
    if (sortOption === "rating") result.sort((a, b) => b.rating - a.rating);
    if (sortOption === "distance" && userLocation) {
      result.sort((a, b) => {
        const d1 = getDistance(userLocation, a);
        const d2 = getDistance(userLocation, b);
        return d1 - d2;
      });
    }

    setFilteredCourts(result);
  }, [priceRange, timeFilter, typeFilter, sortOption, courts]);

  const getDistance = (user, court) =>
    Math.sqrt(
      Math.pow(user.latitude - court.lat, 2) +
        Math.pow(user.longitude - court.lng, 2)
    );

  if (!userLocation)
    return <ActivityIndicator size="large" style={styles.loading} />;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setFilterVisible(true)}
      >
        <Ionicons name="filter" size={28} color="#000" />
        <Text style={styles.filterText}>Bộ lọc</Text>
      </TouchableOpacity>

      <Modal visible={filterVisible} animationType="slide" transparent>
        <View style={styles.modalWrapper}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Bộ lọc tìm kiếm</Text>

            <Text style={styles.label}>Khoảng giá</Text>
            <Picker
              selectedValue={priceRange}
              onValueChange={setPriceRange}
              style={styles.picker}
            >
              <Picker.Item label="0 - 50.000đ" value="0-50000" />
              <Picker.Item label="50.000 - 150.000đ" value="50000-150000" />
              <Picker.Item label="150.000 - 250.000đ" value="150000-250000" />
            </Picker>

            <Text style={styles.label}>Thời gian</Text>
            <Picker
              selectedValue={timeFilter}
              onValueChange={setTimeFilter}
              style={styles.picker}
            >
              <Picker.Item label="Tất cả" value="all" />
              <Picker.Item label="Buổi sáng" value="morning" />
              <Picker.Item label="Buổi chiều" value="afternoon" />
              <Picker.Item label="Buổi tối" value="night" />
            </Picker>

            <Text style={styles.label}>Loại sân</Text>
            <Picker
              selectedValue={typeFilter}
              onValueChange={setTypeFilter}
              style={styles.picker}
            >
              <Picker.Item label="Tất cả" value="all" />
              <Picker.Item label="Trong nhà" value="indoor" />
              <Picker.Item label="Ngoài trời" value="outdoor" />
            </Picker>

            <Text style={styles.label}>Sắp xếp</Text>
            <Picker
              selectedValue={sortOption}
              onValueChange={setSortOption}
              style={styles.picker}
            >
              <Picker.Item label="Theo đánh giá ⭐" value="rating" />
              <Picker.Item label="Gần nhất 🧭" value="distance" />
            </Picker>

            <TouchableOpacity
              style={styles.applyBtn}
              onPress={() => setFilterVisible(false)}
            >
              <Text style={styles.applyText}>Áp dụng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {Platform.OS !== "web" && MapView ? (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
        >
          <Marker
            coordinate={userLocation}
            title="Bạn đang ở đây"
            pinColor="blue"
          />
          {filteredCourts.map((court) => (
            <Marker
              key={court.id}
              coordinate={{ latitude: court.lat, longitude: court.lng }}
              title={court.name}
              description={`Giá: ${court.price}đ - ⭐${court.rating}`}
            />
          ))}
        </MapView>
      ) : (
        <ScrollView style={styles.listContainer}>
          {filteredCourts.map((court) => (
            <View key={court.id} style={styles.courtItem}>
              <Text style={styles.courtName}>{court.name}</Text>
              <Text style={styles.courtInfo}>
                Giá: {court.price}đ - ⭐{court.rating}
              </Text>
              <Text style={styles.courtLocation}>
                📍 {court.lat}, {court.lng}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { marginTop: 40 },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#f2f2f2",
    borderBottomWidth: 1,
    borderColor: "#ddd",
  },
  filterText: { marginLeft: 5, fontSize: 16 },
  modalWrapper: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: { backgroundColor: "#fff", padding: 15, borderRadius: 10 },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  label: { marginTop: 10 },
  picker: { backgroundColor: "#eee", borderRadius: 8, marginTop: 5 },
  applyBtn: {
    marginTop: 15,
    backgroundColor: "#004528",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  applyText: { color: "#fff", fontWeight: "bold" },
  map: { flex: 1 },
  listContainer: { flex: 1 },
  courtItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
  courtName: { fontSize: 16, fontWeight: "bold", marginBottom: 5 },
  courtInfo: { fontSize: 14, color: "#666", marginBottom: 3 },
  courtLocation: { fontSize: 12, color: "#999" },
});
