import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
  ScrollView,
  ScrollView,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { Picker } from "@react-native-picker/picker";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { AppColors, getTheme } from "../constants/theme";

export default function SearchScreen() {
  const navigation = useNavigation();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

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
        api += `&startDate=${today.toISOString().split("T")[0]}&endDate=${
          end.toISOString().split("T")[0]
        }`;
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
    <View style={[styles.container, { backgroundColor: theme.cardBg }]}>
      {/* TOP BAR */}
      <View style={[styles.topBar, { backgroundColor: theme.sectionBg }]}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setFilterVisible(true)}
        >
          <Ionicons name="filter" size={26} color={theme.textPrimary} />
          <Text style={[styles.filterText, { color: theme.textPrimary }]}>
            Bộ lọc
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resetButton} onPress={resetFilters}>
          <Ionicons name="refresh" size={22} color="#fff" />
          <Text style={{ color: "#fff", marginLeft: 4 }}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* FILTER MODAL */}
      <Modal visible={filterVisible} animationType="slide" transparent>
        <View style={styles.modalWrapper}>
          <View
            style={[styles.modalContent, { backgroundColor: theme.cardBg }]}
          >
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
              Bộ lọc tìm kiếm
            </Text>

            {/* PRICE RANGE */}
            <Text style={[styles.label, { color: theme.textPrimary }]}>
              Giá tiền / người
            </Text>
            <Picker
              selectedValue={priceRange}
              onValueChange={setPriceRange}
              style={[styles.picker, { backgroundColor: theme.sectionBg }]}
            >
              <Picker.Item label="0 – 50.000đ" value="0-50000" />
              <Picker.Item label="50.000 – 150.000đ" value="50000-150000" />
              <Picker.Item label="150.000 – 300.000đ" value="150000-300000" />
            </Picker>

            {/* LEVEL */}
            <Text style={[styles.label, { color: theme.textPrimary }]}>
              Trình độ
            </Text>
            <Picker
              selectedValue={levelFilter}
              onValueChange={setLevelFilter}
              style={[styles.picker, { backgroundColor: theme.sectionBg }]}
            >
              <Picker.Item label="Tất cả" value="all" />
              <Picker.Item label="Người mới" value="beginner" />
              <Picker.Item label="Trung bình" value="intermediate" />
              <Picker.Item label="Nâng cao" value="advanced" />
            </Picker>

            {/* NGÀY CHƠI */}
            <Text style={[styles.label, { color: theme.textPrimary }]}>
              Ngày chơi
            </Text>
            <Picker
              selectedValue={dateFilter}
              onValueChange={setDateFilter}
              style={[styles.picker, { backgroundColor: theme.sectionBg }]}
            >
              <Picker.Item label="Tất cả" value="all" />
              <Picker.Item label="Hôm nay" value="today" />
              <Picker.Item label="Ngày mai" value="tomorrow" />
              <Picker.Item label="7 ngày tới" value="7days" />
            </Picker>

            {/* SỐ NGƯỜI THIẾU */}
            <Text style={[styles.label, { color: theme.textPrimary }]}>
              Số người thiếu
            </Text>
            <Picker
              selectedValue={missingFilter}
              onValueChange={setMissingFilter}
              style={[styles.picker, { backgroundColor: theme.sectionBg }]}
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

      {/* MAP + LIST CONTAINER */}
      <View style={{ flex: 1, flexDirection: "column" }}>
        {/* MAP */}
        <MapView
          style={[styles.map, { flex: mode === "courts" ? 1 : 0.5 }]}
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

        {/* LIST VIEW FOR SLOTS */}
        {mode === "slots" && (
          <ScrollView
            style={[styles.listContainer, { backgroundColor: theme.cardBg }]}
          >
            {filtered.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text
                  style={[styles.emptyText, { color: theme.textSecondary }]}
                >
                  Không tìm thấy slot nào
                </Text>
              </View>
            ) : (
              filtered.map((slot) => (
                <TouchableOpacity
                  key={slot.id}
                  style={[
                    styles.slotItem,
                    {
                      backgroundColor: theme.sectionBg,
                      borderColor: darkMode
                        ? AppColors.borderDark
                        : AppColors.lightGray,
                    },
                  ]}
                  onPress={() =>
                    navigation.navigate("SlotDetailScreen", { slotId: slot.id })
                  }
                >
                  <View style={styles.slotHeader}>
                    <Text
                      style={[styles.slotTitle, { color: theme.textPrimary }]}
                    >
                      {slot.title}
                    </Text>
                    <Text
                      style={[styles.slotPrice, { color: AppColors.primary }]}
                    >
                      {slot.price.toLocaleString()}đ
                    </Text>
                  </View>
                  <View style={styles.slotInfo}>
                    <Text
                      style={[styles.infoText, { color: theme.textSecondary }]}
                    >
                      ⏱️ {slot.startTime} - {slot.endTime}
                    </Text>
                    <Text
                      style={[styles.infoText, { color: theme.textSecondary }]}
                    >
                      📅 {slot.date}
                    </Text>
                  </View>
                  <View style={styles.slotFooter}>
                    <Text
                      style={[styles.levelBadge, { color: AppColors.primary }]}
                    >
                      {slot.level}
                    </Text>
                    <Text
                      style={[
                        styles.remainingText,
                        {
                          color: darkMode
                            ? AppColors.secondaryLight
                            : AppColors.primary,
                        },
                      ]}
                    >
                      Còn {slot.missingPlayers} chỗ
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  topBar: {
    flexDirection: "row",
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },

  filterButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  filterText: {
    marginLeft: 6,
    fontSize: 16,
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
    borderRadius: 10,
    padding: 15,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },

  label: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: "600",
  },

  picker: {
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

  applyText: {
    color: "#fff",
    fontWeight: "bold",
  },

  map: {
    width: "100%",
  },

  listContainer: {
    flex: 0.5,
    padding: 10,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },

  emptyText: {
    fontSize: 16,
    fontWeight: "500",
  },

  slotItem: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
  },

  slotHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  slotTitle: {
    fontSize: 14,
    fontWeight: "bold",
    flex: 1,
  },

  slotPrice: {
    fontSize: 13,
    fontWeight: "600",
  },

  slotInfo: {
    marginVertical: 8,
  },

  infoText: {
    fontSize: 12,
    marginVertical: 2,
  },

  slotFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },

  levelBadge: {
    fontSize: 11,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "rgba(45, 80, 22, 0.1)",
  },

  remainingText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
