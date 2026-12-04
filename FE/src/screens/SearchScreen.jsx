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
  SafeAreaView,
  ImageBackground,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { Picker } from "@react-native-picker/picker";
import Ionicons from "react-native-vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { AppColors, AppSizes, AppFonts, getTheme } from "../constants/theme";
import { styles as authStyles } from "../styles/authStyles";

export default function SearchScreen() {
  const navigation = useNavigation();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const [courts, setCourts] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [mode, setMode] = useState("courts");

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

  const fetchSlotsWithFilter = async () => {
    try {
      const [minPrice, maxPrice] = priceRange.split("-");

      let api = `${API_URL}/api/slots?minPrice=${minPrice}&maxPrice=${maxPrice}`;

      if (levelFilter !== "all") api += `&level=${levelFilter}`;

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

  if (!userLocation)
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AppColors.secondary} />
        <Text style={styles.loadingText}>Đang lấy vị trí...</Text>
      </View>
    );

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={theme.backgroundImage1}
        style={authStyles.background}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["#C9FF94", "#7CB342", "#2D6A4F"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={AppColors.white} />
          </TouchableOpacity>
          <Text style={styles.title}>Tìm kiếm</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => setFilterVisible(true)}
            >
              <Ionicons name="filter" size={24} color={AppColors.white} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={resetFilters}
            >
              <Ionicons name="refresh" size={24} color={AppColors.white} />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={{ flex: 1, flexDirection: "column" }}>
          <MapView
            style={[styles.map, { flex: mode === "courts" ? 1 : 3 }]}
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

            {mode === "courts" &&
              filtered.map((court) => (
                <Marker
                  key={court.id}
                  coordinate={{ latitude: court.lat, longitude: court.lng }}
                  title={court.name}
                  description={`Giá: ${court.price.toLocaleString()}đ`}
                />
              ))}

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

          {mode === "slots" && (
            <ScrollView style={styles.listContainer}>
              {filtered.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Ionicons name="search-outline" size={64} color={AppColors.gray400} />
                  <Text style={[styles.emptyText, { color: theme.textPrimary }]}>Không tìm thấy slot nào</Text>
                  <Text style={styles.emptySubtext}>Thử điều chỉnh bộ lọc</Text>
                </View>
              ) : (
                filtered.map((slot) => (
                  <TouchableOpacity
                    key={slot.id}
                    style={styles.slotItem}
                    onPress={() =>
                      navigation.navigate("SlotDetailScreen", { slotId: slot.id })
                    }
                    activeOpacity={0.7}
                  >
                    <View style={styles.slotHeader}>
                      <Text style={styles.slotTitle} numberOfLines={1}>
                        {slot.title}
                      </Text>
                      <Text style={styles.slotPrice}>
                        {slot.price.toLocaleString()}đ
                      </Text>
                    </View>
                    <View style={styles.slotInfo}>
                      <View style={styles.slotRow}>
                        <Ionicons name="time-outline" size={14} color={AppColors.textSecondary} />
                        <Text style={styles.infoText}>
                          {slot.startTime} - {slot.endTime}
                        </Text>
                      </View>
                      <View style={styles.slotRow}>
                        <Ionicons name="calendar-outline" size={14} color={AppColors.textSecondary} />
                        <Text style={styles.infoText}>{slot.date}</Text>
                      </View>
                    </View>
                    <View style={styles.slotFooter}>
                      <View style={styles.levelBadge}>
                        <Text style={styles.levelText}>{slot.level}</Text>
                      </View>
                      <Text style={styles.remainingText}>
                        Còn {slot.missingPlayers} chỗ
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          )}
        </View>

        <Modal visible={filterVisible} animationType="slide" transparent onRequestClose={() => setFilterVisible(false)}>
          <View style={styles.modalWrapper}>
            <TouchableOpacity
              style={styles.modalBackdrop}
              activeOpacity={1}
              onPress={() => setFilterVisible(false)}
            />
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Bộ lọc tìm kiếm</Text>
                <TouchableOpacity onPress={() => setFilterVisible(false)}>
                  <Ionicons name="close" size={24} color={AppColors.textPrimary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalBody}>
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
              </ScrollView>

              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.applyButton}
                  onPress={() => {
                    setMode("slots");
                    fetchSlotsWithFilter();
                    setFilterVisible(false);
                  }}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={[AppColors.secondaryLight, AppColors.secondary]}
                    style={styles.applyButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.applyText}>Áp dụng</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    shadowColor: '#0D532B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    width: "100%",
  },
  listContainer: {
    flex: 0.5,
    padding: AppSizes.lg,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: AppSizes.xl,
  },
  emptyText: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginTop: AppSizes.lg,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginTop: AppSizes.sm,
    textAlign: 'center',
  },
  slotItem: {
    backgroundColor: 'rgba(204, 250, 190, 0.90)',
    borderRadius: AppSizes.radiusLg,
    padding: AppSizes.md,
    marginBottom: AppSizes.md,
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: AppColors.secondary,
  },
  slotHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: AppSizes.sm,
  },
  slotTitle: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    flex: 1,
    marginRight: AppSizes.sm,
  },
  slotPrice: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.bold,
    color: AppColors.secondary,
  },
  slotInfo: {
    marginVertical: AppSizes.sm,
    gap: 4,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
  },
  slotFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: AppSizes.xs,
  },
  levelBadge: {
    backgroundColor: AppColors.white,
    paddingHorizontal: AppSizes.sm,
    paddingVertical: 4,
    borderRadius: AppSizes.radiusSm,
    borderWidth: 1,
    borderColor: AppColors.secondary,
  },
  levelText: {
    fontSize: AppFonts.xs,
    fontWeight: AppFonts.semiBold,
    color: AppColors.secondary,
  },
  remainingText: {
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.semiBold,
    color: AppColors.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: AppSizes.md,
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  modalWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: AppSizes.radiusXl,
    borderTopRightRadius: AppSizes.radiusXl,
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray200,
  },
  modalTitle: {
    fontSize: AppFonts.xl,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
  },
  modalBody: {
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    maxHeight: '70%',
  },
  label: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.sm,
    marginTop: AppSizes.md,
  },
  picker: {
    backgroundColor: AppColors.gray100,
    borderRadius: AppSizes.radiusMd,
    marginBottom: AppSizes.xs,
  },
  modalFooter: {
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    borderTopWidth: 1,
    borderTopColor: AppColors.gray200,
  },
  applyButton: {
    borderRadius: AppSizes.radiusMd,
    overflow: 'hidden',
  },
  applyButtonGradient: {
    paddingVertical: AppSizes.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyText: {
    color: AppColors.white,
    fontSize: AppFonts.md,
    fontWeight: AppFonts.bold,
  },
});
