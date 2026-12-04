import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Modal,
  TextInput,
  Text,
  Image,
  FlatList,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ImageBackground,
} from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { Input } from "../components/ui/Input";
import AppButton from "../components/AppButton";
import DateTimePicker from "@react-native-community/datetimepicker";
import { styles as authStyles } from "../styles/authStyles";
import { useNavigation } from "@react-navigation/native";
import MapView, { Marker } from "react-native-maps";
import * as ImagePicker from "expo-image-picker";
import { AppColors, AppSizes, AppFonts, getTheme } from "../constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { LinearGradient } from "expo-linear-gradient";

export default function PostSlotScreen() {
  const { t } = useTranslation();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
  const navigation = useNavigation();
  const API_URL = process.env.EXPO_PUBLIC_API_URL;

  const [title, setTitle] = useState("");
  const [date, setDate] = useState(null);
  const [address, setAddress] = useState("");
  const [missing, setMissing] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedShuttle, setSelectedShuttle] = useState("");
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showShuttleModal, setShowShuttleModal] = useState(false);
  const [images, setImages] = useState([]);
  const [marker, setMarker] = useState(null);
  const [courts, setCourts] = useState([]);
  const [loadingCourts, setLoadingCourts] = useState(false);
  const [courtListVisible, setCourtListVisible] = useState(false);
  const [mapSelectVisible, setMapSelectVisible] = useState(false);
  const [highlightedCourt, setHighlightedCourt] = useState(null);
  const [selectedCourt, setSelectedCourt] = useState(null);

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        alert("Cần quyền truy cập ảnh!");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled) {
        const selected = result.assets.map((asset) => asset.uri);
        setImages((prev) => [...prev, ...selected].slice(0, 5));
      }
    } catch (err) {
      console.log("Image pick err:", err);
      alert("Lỗi chọn ảnh");
    }
  };

  const formatDate = (d) => {
    if (!d) return "";
    try {
      return new Date(d).toLocaleDateString();
    } catch (e) {
      return "";
    }
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) setDate(selectedDate);
  };

  useEffect(() => {
    fetchCourts();
  }, []);

  const fetchCourts = async () => {
    setLoadingCourts(true);
    try {
      const res = await fetch(`${API_URL}/api/courts`);
      const data = await res.json();
      const arr = Array.isArray(data) ? data : (data.courts || data.items || []);
      const formatted = arr
        .map((c) => ({
          _id: c._id || c.id,
          name: c.name || c.title || "Sân không tên",
          address: c.address || (c.location && `${c.location.coordinates[1]}, ${c.location.coordinates[0]}`) || "",
          lat: c.location?.coordinates ? c.location.coordinates[1] : (c.lat || null),
          lng: c.location?.coordinates ? c.location.coordinates[0] : (c.lng || null),
          images: c.images || [],
          priceRange: c.priceRange || { min: c.price || 50000 },
          raw: c,
        }))
        .filter((c) => c.lat !== undefined && c.lat !== null && c.lng !== undefined && c.lng !== null);
      setCourts(formatted);
    } catch (err) {
      console.log("Fetch courts err:", err);
    } finally {
      setLoadingCourts(false);
    }
  };

  const chooseCourt = (court) => {
    setSelectedCourt(court);
    setAddress(court.address || court.name || "");
    setMarker({ latitude: court.lat, longitude: court.lng });
    setCourtListVisible(false);
    setMapSelectVisible(false);
  };

  const submitSlot = async () => {
    if (
      !title ||
      !date ||
      !startTime ||
      !endTime ||
      !address ||
      !selectedLevel ||
      !selectedShuttle ||
      !missing ||
      !price
    ) {
      alert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    const token = await AsyncStorage.getItem("token");
    if (!token) {
      alert("Bạn chưa đăng nhập!");
      return;
    }

    try {
      const fields = {
        title,
        description,
        date: date.toISOString(),
        startTime: startTime.toTimeString().slice(0, 5),
        endTime: endTime.toTimeString().slice(0, 5),
        level:
          selectedLevel === "Người mới"
            ? "beginner"
            : selectedLevel === "Trung bình"
            ? "intermediate"
            : "advanced",
        playType: "doubles",
        shuttleType: selectedShuttle === "Lông vũ" ? "feather" : "plastic",
        maxPlayers: Number(missing) + 1,
        missingPlayers: Number(missing),
        pricePerPerson: Number(price),
        address,
        location: JSON.stringify({
          type: "Point",
          coordinates: selectedCourt
            ? [selectedCourt.lng, selectedCourt.lat]
            : marker
            ? [marker.longitude, marker.latitude]
            : [],
        }),
      };

      let formData = new FormData();

      Object.entries(fields).forEach(([key, value]) => {
        formData.append(key, value);
      });

      images.forEach((uri, index) => {
        formData.append("images", {
          uri: uri,
          name: `slot_${Date.now()}_${index}.jpg`,
          type: "image/jpeg",
        });
      });

      console.log("Submitting to:", `${API_URL}/api/slots`);

      const res = await fetch(`${API_URL}/api/slots`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        console.log("Server error:", data);
        alert(data.message || "Lỗi server, thử lại");
        return;
      }

      alert("Đăng slot thành công!");
      setTitle("");
      setDate(null);
      setAddress("");
      setMissing("");
      setPrice("");
      setDescription("");
      setStartTime(null);
      setEndTime(null);
      setSelectedLevel("");
      setSelectedShuttle("");
      setImages([]);
      setMarker(null);
      setSelectedCourt(null);

      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate("HomeTabs");
      }
    } catch (err) {
      console.log("Submit error:", err);
      alert("Không thể kết nối tới server!");
    }
  };

  const renderCourtItem = ({ item }) => (
    <TouchableOpacity style={styles.courtItem} onPress={() => chooseCourt(item)}>
      <Image
        source={{ uri: item.images && item.images.length > 0 ? item.images[0] : "https://placehold.co/80x80" }}
        style={styles.courtThumb}
      />
      <View style={{ flex: 1, marginLeft: AppSizes.sm }}>
        <Text style={styles.courtName}>{item.name}</Text>
        <Text style={styles.courtAddress}>{item.address}</Text>
        <Text style={styles.courtPrice}>
          Giá từ: {item.priceRange?.min ? item.priceRange.min.toLocaleString() : "—"}đ
        </Text>
      </View>
    </TouchableOpacity>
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
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={AppColors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Đăng slot vãng lai</Text>
          <View style={{ width: 24 }} />
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Input
              label={
                <>
                  Tên slot / Tiêu đề <Text style={styles.star}>*</Text>
                </>
              }
              placeholder="VD: Slot cầu lông tối Thứ 7 – Quận 10"
              value={title}
              onChangeText={setTitle}
            />

            <View style={styles.labelWithIconContainer}>
              <Image source={require("../images/slot/lich.png")} style={styles.labelIcon} />
              <Text style={styles.label}>
                Ngày & Giờ <Text style={styles.star}>*</Text>
              </Text>
            </View>

            <Input
              label="Ngày chơi"
              value={date ? formatDate(date) : ""}
              onFocus={() => setShowDatePicker(true)}
              placeholder="Chọn ngày"
            />
            {showDatePicker && (
              <DateTimePicker value={date || new Date()} mode="date" display="default" onChange={handleDateChange} />
            )}

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: AppSizes.sm }}>
                <Input
                  label="Giờ bắt đầu"
                  placeholder="Chọn giờ"
                  value={startTime ? startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                  editable={false}
                  rightIcon={
                    <TouchableOpacity onPress={() => setShowStartPicker(true)}>
                      <Feather name="clock" size={18} color={AppColors.secondary} />
                    </TouchableOpacity>
                  }
                  onPressIn={() => setShowStartPicker(true)}
                />
                {showStartPicker && (
                  <DateTimePicker
                    value={startTime || new Date()}
                    mode="time"
                    is24Hour={true}
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={(e, t) => {
                      setShowStartPicker(false);
                      if (t) setStartTime(t);
                    }}
                  />
                )}
              </View>

              <View style={{ flex: 1 }}>
                <Input
                  label="Giờ kết thúc"
                  placeholder="Chọn giờ"
                  value={endTime ? endTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                  editable={false}
                  rightIcon={
                    <TouchableOpacity onPress={() => setShowEndPicker(true)}>
                      <Feather name="clock" size={18} color={AppColors.secondary} />
                    </TouchableOpacity>
                  }
                  onPressIn={() => setShowEndPicker(true)}
                />
                {showEndPicker && (
                  <DateTimePicker
                    value={endTime || new Date()}
                    mode="time"
                    is24Hour={true}
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={(e, t) => {
                      setShowEndPicker(false);
                      if (t) setEndTime(t);
                    }}
                  />
                )}
              </View>
            </View>

            <View style={{ marginBottom: AppSizes.sm }}>
              <View style={styles.labelWithIconContainer}>
                <Image source={require("../images/slot/dinhvi.png")} style={styles.labelIcon} />
                <Text style={styles.label}>
                  Địa chỉ sân <Text style={styles.star}>*</Text>
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  setCourtListVisible(true);
                }}
              >
                <Input
                  placeholder="Nhập địa chỉ sân cầu lông"
                  value={address}
                  editable={false}
                  pointerEvents="none"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mapBtn}
                onPress={() => setMapSelectVisible(true)}
              >
                <Image source={require("../images/slot/bando.png")} style={styles.labelIcon} />
                <Text style={styles.mapBtnText}>Chọn trên bản đồ</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: AppSizes.sm }}>
                <View style={styles.labelWithIconContainer}>
                  <Image source={require("../images/slot/muiten.png")} style={styles.labelIcon} />
                  <Text style={styles.label}>
                    Trình độ <Text style={styles.star}>*</Text>
                  </Text>
                </View>
                <TouchableOpacity style={styles.timeBox} onPress={() => setShowLevelModal(true)}>
                  <Text style={styles.selectText}>{selectedLevel || "Chọn trình độ"}</Text>
                </TouchableOpacity>
              </View>

              <View style={{ flex: 1 }}>
                <View style={styles.labelWithIconContainer}>
                  <Image source={require("../images/slot/nguoi.png")} style={styles.labelIcon} />
                  <Text style={styles.label}>
                    Loại cầu <Text style={styles.star}>*</Text>
                  </Text>
                </View>
                <TouchableOpacity style={styles.timeBox} onPress={() => setShowShuttleModal(true)}>
                  <Text style={styles.selectText}>{selectedShuttle || "Chọn loại"}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Modal visible={showLevelModal} transparent animationType="fade">
              <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Chọn trình độ</Text>
                  {["Người mới", "Trung bình", "Cao cấp"].map((level, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={styles.optionItem}
                      onPress={() => {
                        setSelectedLevel(level);
                        setShowLevelModal(false);
                      }}
                    >
                      <Text style={styles.optionText}>{level}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </Modal>

            <Modal visible={showShuttleModal} transparent animationType="fade">
              <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Chọn loại cầu</Text>
                  {["Nhựa", "Lông vũ"].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={styles.optionItem}
                      onPress={() => {
                        setSelectedShuttle(type);
                        setShowShuttleModal(false);
                      }}
                    >
                      <Text style={styles.optionText}>{type}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </Modal>

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: AppSizes.sm }}>
                <View style={styles.labelWithIconContainer}>
                  <Image source={require("../images/slot/nguoi.png")} style={styles.labelIcon} />
                  <Text style={styles.label}>
                    Số người thiếu <Text style={styles.star}>*</Text>
                  </Text>
                </View>
                <Input placeholder="0" keyboardType="numeric" value={missing} onChangeText={setMissing} style={{ height: 44 }} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.label}>
                  Giá tiền/người <Text style={styles.star}>*</Text>
                </Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    placeholder="0"
                    placeholderTextColor={AppColors.textSecondary}
                    keyboardType="numeric"
                    value={price}
                    onChangeText={setPrice}
                    style={styles.priceInput}
                  />
                  <Text style={styles.currencyText}>₫</Text>
                </View>
              </View>
            </View>

            <Input
              label="Mô tả thêm"
              placeholder="Chia sẻ thêm về slot của bạn..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={{ height: 100, textAlignVertical: "top" }}
            />
            <Text style={styles.limit}>Tối đa 500 ký tự</Text>

            <View style={styles.labelWithIconContainer}>
              <Image source={require("../images/slot/camera.png")} style={styles.labelIconFeather} />
              <View style={{ justifyContent: "center" }}>
                <Text style={styles.label}>Ảnh sân (Tùy chọn)</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
              <Feather name="camera" size={26} color={AppColors.secondary} />
              <Text style={styles.uploadText}>Chọn ảnh từ thư viện</Text>
              <Text style={styles.subText}>Tối đa 5 ảnh</Text>

              <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: AppSizes.sm }}>
                {images.map((uri, index) => (
                  <Image key={index} source={{ uri }} style={styles.thumbImage} />
                ))}
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.tipBox}>
            <Text style={styles.tipText}>
              Mẹo: Slot có thông tin đầy đủ và ảnh đẹp sẽ thu hút nhiều người tham gia hơn!
            </Text>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <AppButton title="Hủy" variant="danger" onPress={() => navigation.goBack()} style={{ flex: 0.5, marginRight: AppSizes.xs }} fullWidth />
          <AppButton title="Đăng" variant="secondary" onPress={submitSlot} style={{ flex: 1, marginLeft: AppSizes.xs }} fullWidth />
        </View>

        <Modal visible={courtListVisible} animationType="slide">
          <View style={{ flex: 1 }}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setCourtListVisible(false)}>
                <Ionicons name="chevron-back" size={22} color={AppColors.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.modalHeaderTitle}>Chọn sân</Text>
            </View>

            {loadingCourts ? (
              <ActivityIndicator size="large" style={{ marginTop: 40 }} color={AppColors.secondary} />
            ) : (
              <FlatList data={courts} keyExtractor={(i) => i._id} renderItem={renderCourtItem} contentContainerStyle={{ padding: AppSizes.md }} />
            )}
          </View>
        </Modal>

        <Modal visible={mapSelectVisible} animationType="slide">
          <View style={{ flex: 1 }}>
            <View style={styles.mapModalHeader}>
              <TouchableOpacity onPress={() => setMapSelectVisible(false)}>
                <Ionicons name="chevron-back" size={22} color={AppColors.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.mapModalTitle}>Chọn sân trên bản đồ</Text>

              <TouchableOpacity
                onPress={() => {
                  if (highlightedCourt) chooseCourt(highlightedCourt);
                  else if (marker) {
                    setSelectedCourt(null);
                    setAddress(marker ? `Lat: ${marker.latitude.toFixed(5)}, Lng: ${marker.longitude.toFixed(5)}` : "");
                    setMapSelectVisible(false);
                  } else {
                    Alert.alert("Chưa chọn sân", "Hãy chạm vào 1 marker sân hoặc đặt 1 vị trí trên bản đồ.");
                  }
                }}
                style={styles.mapSelectBtn}
              >
                <Text style={styles.mapSelectBtnText}>{highlightedCourt ? "Chọn sân này" : "Chọn vị trí"}</Text>
              </TouchableOpacity>
            </View>

            <MapView
              style={{ flex: 1 }}
              initialRegion={{
                latitude: courts.length > 0 ? courts[0].lat : 10.762622,
                longitude: courts.length > 0 ? courts[0].lng : 106.660172,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
              onPress={(e) => {
                setMarker(e.nativeEvent.coordinate);
                setHighlightedCourt(null);
              }}
            >
              {courts.map((c) => (
                <Marker
                  key={c._id}
                  coordinate={{ latitude: c.lat, longitude: c.lng }}
                  title={c.name}
                  description={c.address}
                  pinColor={highlightedCourt && highlightedCourt._id === c._id ? "green" : "red"}
                  onPress={() => {
                    setHighlightedCourt(c);
                    setMarker({ latitude: c.lat, longitude: c.lng });
                  }}
                />
              ))}

              {marker && <Marker coordinate={marker} pinColor="blue" />}
            </MapView>

            <View style={styles.mapPreview}>
              {highlightedCourt ? (
                <View style={styles.mapPreviewContent}>
                  <Image source={{ uri: highlightedCourt.images?.[0] || "https://placehold.co/80x80" }} style={styles.mapPreviewImage} />
                  <View style={styles.mapPreviewInfo}>
                    <Text style={styles.mapPreviewName}>{highlightedCourt.name}</Text>
                    <Text style={styles.mapPreviewAddress}>{highlightedCourt.address}</Text>
                    <Text style={styles.mapPreviewPrice}>Giá từ: {highlightedCourt.priceRange?.min?.toLocaleString() || "—"}đ</Text>
                  </View>
                </View>
              ) : marker ? (
                <Text style={styles.mapPreviewText}>Vị trí đã chọn: {marker.latitude.toFixed(5)}, {marker.longitude.toFixed(5)}</Text>
              ) : (
                <Text style={styles.mapPreviewText}>Chạm vào 1 marker để xem chi tiết hoặc chạm vào bản đồ để đặt vị trí.</Text>
              )}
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
    backgroundColor: "transparent",
  },
  header: {
    height: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: AppSizes.lg,
    paddingTop: AppSizes.sm,
    shadowColor: AppColors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: AppFonts.xl,
    fontWeight: AppFonts.bold,
    color: AppColors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: AppSizes.md,
    paddingBottom: 120,
  },
  card: { 
    backgroundColor: "rgba(204, 250, 190, 0.90)",
    borderRadius: AppSizes.radiusLg,
    padding: AppSizes.lg,
    marginBottom: AppSizes.lg,
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: AppColors.secondary,
  },
  labelWithIconContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: AppSizes.xs,
  },
  labelIcon: {
    width: 18,
    height: 18,
    marginRight: AppSizes.xs,
  },
  labelIconFeather: {
    width: 18,
    height: 18,
    marginRight: AppSizes.xs,
  },
  label: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
  },
  star: {
    color: AppColors.error,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: AppSizes.md,
  },
  timeBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: AppColors.secondary,
    borderRadius: AppSizes.radiusMd,
    padding: AppSizes.md,
    backgroundColor: AppColors.white,
    marginTop: AppSizes.xxs,
  },
  selectText: {
    marginTop: AppSizes.xxs,
    color: AppColors.textSecondary,
    fontSize: AppFonts.md,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: AppColors.secondary,
    borderRadius: AppSizes.radiusMd,
    backgroundColor: AppColors.white,
    paddingHorizontal: AppSizes.md,
    marginTop: AppSizes.sm,
    height: 44,
  },
  priceInput: {
    flex: 1,
    borderWidth: 0,
    paddingVertical: AppSizes.sm,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
  },
  currencyText: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
  },
  mapBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: AppSizes.md,
    borderWidth: 1,
    borderColor: AppColors.secondary,
    borderRadius: AppSizes.radiusMd,
    marginTop: AppSizes.sm,
    backgroundColor: AppColors.white,
  },
  mapBtnText: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    marginLeft: AppSizes.xs,
  },
  uploadBox: {
    height: 150,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: AppSizes.radiusMd,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: AppColors.white,
    marginBottom: AppSizes.md,
  },
  uploadText: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    marginTop: AppSizes.xs,
  },
  subText: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginTop: AppSizes.xxs,
  },
  thumbImage: {
    width: 60,
    height: 60,
    marginRight: AppSizes.xs,
    marginBottom: AppSizes.xs,
    borderRadius: AppSizes.radiusMd,
  },
  tipBox: {
    backgroundColor: "rgba(230, 255, 242, 0.9)",
    padding: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    borderColor: AppColors.accent,
    borderWidth: 1,
  },
  tipText: {
    fontSize: AppFonts.sm,
    color: AppColors.secondary,
  },
  limit: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginBottom: AppSizes.md,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    padding: AppSizes.md,
    backgroundColor: AppColors.white,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: AppColors.white,
    borderRadius: AppSizes.radiusMd,
    padding: AppSizes.lg,
    width: "80%",
  },
  modalTitle: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.md,
  },
  optionItem: {
    paddingVertical: AppSizes.sm,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  optionText: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
  },
  modalHeader: {
    padding: AppSizes.md,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: AppColors.border,
  },
  modalHeaderTitle: {
    fontWeight: AppFonts.bold,
    marginLeft: AppSizes.md,
    fontSize: AppFonts.lg,
    color: AppColors.textPrimary,
  },
  courtItem: {
    flexDirection: "row",
    padding: AppSizes.md,
    backgroundColor: "rgba(204, 250, 190, 0.90)",
    borderRadius: AppSizes.radiusMd,
    marginBottom: AppSizes.sm,
    alignItems: "center",
    shadowColor: AppColors.primary,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
    borderWidth: 1,
    borderColor: AppColors.secondary,
  },
  courtThumb: {
    width: 80,
    height: 80,
    borderRadius: AppSizes.radiusMd,
    backgroundColor: AppColors.gray200,
  },
  courtName: {
    fontWeight: AppFonts.semiBold,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
  },
  courtAddress: {
    color: AppColors.textSecondary,
    fontSize: AppFonts.sm,
    marginTop: AppSizes.xxs,
  },
  courtPrice: {
    color: AppColors.textSecondary,
    fontSize: AppFonts.sm,
    marginTop: AppSizes.xs,
  },
  mapModalHeader: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: AppSizes.md,
    borderBottomWidth: 1,
    borderColor: AppColors.border,
  },
  mapModalTitle: {
    fontWeight: AppFonts.bold,
    marginLeft: AppSizes.md,
    flex: 1,
    fontSize: AppFonts.lg,
    color: AppColors.textPrimary,
  },
  mapSelectBtn: {
    paddingHorizontal: AppSizes.md,
    paddingVertical: AppSizes.xs,
    backgroundColor: AppColors.secondary,
    borderRadius: AppSizes.radiusMd,
  },
  mapSelectBtnText: {
    color: AppColors.white,
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
  },
  mapPreview: {
    padding: AppSizes.md,
    borderTopWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.white,
  },
  mapPreviewContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  mapPreviewImage: {
    width: 72,
    height: 72,
    borderRadius: AppSizes.radiusMd,
  },
  mapPreviewInfo: {
    marginLeft: AppSizes.sm,
    flex: 1,
  },
  mapPreviewName: {
    fontWeight: AppFonts.bold,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
  },
  mapPreviewAddress: {
    color: AppColors.textSecondary,
    fontSize: AppFonts.sm,
    marginTop: AppSizes.xxs,
  },
  mapPreviewPrice: {
    marginTop: AppSizes.xs,
    fontSize: AppFonts.sm,
    color: AppColors.textPrimary,
  },
  mapPreviewText: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
  },
});
