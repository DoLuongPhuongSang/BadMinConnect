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
import { useNavigation } from "@react-navigation/native";

// Conditionally import react-native-maps only on native platforms
let MapView, Marker;
if (Platform.OS !== "web") {
  const Maps = require("react-native-maps");
  MapView = Maps.default;
  Marker = Maps.Marker;
}

export default function SearchScreen() {
  const navigation = useNavigation();

  const [courts, setCourts] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [mode, setMode] = useState("courts"); // "courts" or "slots"

  const [priceRange, setPriceRange] = useState("0-300000");
  const [levelFilter, setLevelFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [missingFilter, setMissingFilter] = useState("all");

  const [userLocation, setUserLocation] = useState(null);
  const [filterVisible, setFilterVisible] = useState(false);

  const API_URL = process.env.EXPO_PUBLIC_API_URL;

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

  // ============================
  // FETCH COURTS DEFAULT
  // ============================
  useEffect(() => {
    const fetchCourts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/courts`);
        const data = await res.json();

        const formatted = data.map((c) => ({
          id: c._id,
          name: c.name,
          lat: c.location.coordinates[1],
          lng: c.location.coordinates[0],
          price: c.priceRange?.min || 50000,
          rating: c.rating || 4.5,
        }));

        setCourts(formatted);
        setFiltered(formatted);
      } catch (e) {
        console.log("Fetch COURT error:", e);
      }
    };

    fetchCourts();
  }, []);

  // ============================
  // FETCH SLOT DATA (FILTERED)
  // ============================
  const fetchSlotsWithFilter = async () => {
    try {
      const [minPrice, maxPrice] = priceRange.split("-");

      let api = `${API_URL}/api/slots?minPrice=${minPrice}&maxPrice=${maxPrice}`;

      if (levelFilter !== "all") api += `&level=${levelFilter}`;

      // --- DATE FILTER ---
      const today = new Date();
      if (dateFilter === "today") {
        api += `&date=${today.toISOString().split("T")[0]}`;
      }
      if (dateFilter === "tomorrow") {
        const t = new Date(today);
        t.setDate(t.getDate() + 1);
        api += `&date=${t.toISOString().split("T")[0]}`;
      }
      if (dateFilter === "7days") {
        const end = new Date(today);
        end.setDate(end.getDate() + 7);
        api += `&startDate=${today.toISOString().split("T")[0]}&endDate=${end
          .toISOString()
          .split("T")[0]}`;
      }

      // --- MISSING FILTER ---
      if (missingFilter !== "all") {
        if (missingFilter === "3+") api += `&missingMin=3`;
        else api += `&missing=${missingFilter}`;
      }

      const res = await fetch(api);
      const data = await res.json();

      if (!data.slots) return;

      const formatted = data.slots
        .map((s) => ({
          id: s._id,
          title: s.title,
          lat: s.location.coordinates[1],
          lng: s.location.coordinates[0],
          price: s.pricePerPerson,
          startTime: s.startTime,
          endTime: s.endTime,
          level: s.level,
          missingPlayers: s.maxPlayers - s.currentPlayers,
          date: s.date,
        }))
        .filter((s) => s.lat && s.lng);

      setFiltered(formatted);
    } catch (err) {
      console.log("Fetch SLOT error:", err);
    }
  };

  const resetFilters = () => {
    setMode("courts");
    setFiltered(courts);
    setPriceRange("0-300000");
    setLevelFilter("all");
    setDateFilter("all");
    setMissingFilter("all");
    setFilterVisible(false);
  };

  const getDistance = (user, point) =>
    Math.sqrt(
      Math.pow(user.latitude - point.lat, 2) +
        Math.pow(user.longitude - point.lng, 2)
    );

  if (!userLocation)
    return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  return (
    <View style={styles.container}>
      {/* ============================
            FILTER BUTTON + RESET BUTTON
      ============================= */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setFilterVisible(true)}
        >
          <Ionicons name="filter" size={26} />
          <Text style={{ marginLeft: 6 }}>Bộ lọc</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resetButton} onPress={resetFilters}>
          <Ionicons name="refresh" size={22} color="#fff" />
          <Text style={{ color: "#fff", marginLeft: 4 }}>Reset</Text>
        </TouchableOpacity>
      </View>


      <Modal visible={filterVisible} animationType="slide" transparent>
        <View style={styles.modalWrapper}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Bộ lọc tìm kiếm</Text>

            {/* PRICE RANGE */}
            <Text style={styles.label}>Giá tiền / người</Text>
            <Picker
              selectedValue={priceRange}
              onValueChange={setPriceRange}
              style={styles.picker}
            >
              <Picker.Item label="0 – 50.000đ" value="0-50000" />
              <Picker.Item label="50.000 – 150.000đ" value="50000-150000" />
              <Picker.Item label="150.000 – 300.000đ" value="150000-300000" />
            </Picker>

            {/* LEVEL */}
            <Text style={styles.label}>Trình độ</Text>
            <Picker
              selectedValue={levelFilter}
              onValueChange={setLevelFilter}
              style={styles.picker}
            >
              <Picker.Item label="Tất cả" value="all" />
              <Picker.Item label="Người mới" value="beginner" />
              <Picker.Item label="Trung bình" value="intermediate" />
              <Picker.Item label="Nâng cao" value="advanced" />
            </Picker>


            {/* NGÀY CHƠI */}
            <Text style={styles.label}>Ngày chơi</Text>
            <Picker
              selectedValue={dateFilter}
              onValueChange={setDateFilter}
              style={styles.picker}
            >
              <Picker.Item label="Tất cả" value="all" />
              <Picker.Item label="Hôm nay" value="today" />
              <Picker.Item label="Ngày mai" value="tomorrow" />
              <Picker.Item label="7 ngày tới" value="7days" />
            </Picker>

            {/* SỐ NGƯỜI THIẾU */}
            <Text style={styles.label}>Số người thiếu</Text>
            <Picker
              selectedValue={missingFilter}
              onValueChange={setMissingFilter}
              style={styles.picker}
            >
              <Picker.Item label="Tất cả" value="all" />
              <Picker.Item label="1 người" value="1" />
              <Picker.Item label="2 người" value="2" />
              <Picker.Item label="3+ người" value="3+" />
            </Picker>

            {/* APPLY */}
            <TouchableOpacity
              style={styles.applyBtn}
              onPress={() => {
                setMode("slots");
                fetchSlotsWithFilter();
                setFilterVisible(false);
              }}
            >
              <Text style={styles.applyText}>Áp dụng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ============================
            MAP
      ============================= */}
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
      >
        {/* USER */}
        <Marker
          coordinate={userLocation}
          title="Bạn đang ở đây"
          pinColor="blue"
        />

        {/* COURTS MARKERS */}
        {mode === "courts" &&
          filtered.map((court) => (
            <Marker
              key={court.id}
              coordinate={{ latitude: court.lat, longitude: court.lng }}
              title={court.name}
              description={`Giá: ${court.price.toLocaleString()}đ`}
            />
          ))}

        {/* SLOTS MARKERS */}
        {mode === "slots" &&
          filtered.map((slot) => (
            <Marker
              key={slot.id}
              coordinate={{ latitude: slot.lat, longitude: slot.lng }}
              title={slot.title}
              description={`${slot.price.toLocaleString()}đ/người`}
              onPress={() =>
                navigation.navigate("SlotDetailScreen", { slotId: slot.id })
              }
            />
          ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  topBar: {
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#f2f2f2",
    borderBottomWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },

  filterButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  resetButton: {
    flexDirection: "row",
    marginLeft: "auto",
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#004528",
    borderRadius: 6,
    alignItems: "center",
  },

  modalWrapper: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    padding: 20,
  },

  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
  },

  modalTitle: { fontSize: 18, fontWeight: "bold" },

  label: { marginTop: 10 },

  picker: {
    backgroundColor: "#eee",
    borderRadius: 8,
    marginTop: 5,
  },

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
