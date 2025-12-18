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
} from "react-native";
// Chua co het chuyen doi ngon ngu
import { Ionicons, Feather } from "@expo/vector-icons";
import { Button } from "../components/ui/Button";
import { Typography } from "../components/ui/Typography";
import { Input } from "../components/ui/Input";
import DateTimePicker from "@react-native-community/datetimepicker";
import { FONT_FAMILY } from "../components/ui/Typography";
import { styles as authStyles } from "../styles/authStyles";
import { useNavigation } from "@react-navigation/native";
import MapView, { Marker } from "react-native-maps";
import * as ImagePicker from "expo-image-picker";
import { AppColors, getTheme } from "../constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

export default function PostSlotScreen() {
  const { t } = useTranslation();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
  const navigation = useNavigation();
  const API_URL = process.env.EXPO_PUBLIC_API_URL;
  // form fields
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

  // level / shuttle
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedShuttle, setSelectedShuttle] = useState("");
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showShuttleModal, setShowShuttleModal] = useState(false);

  // images
  const [images, setImages] = useState([]);

  // marker/manual location (when user picks on map without choosing court)
  const [marker, setMarker] = useState(null);

  // courts data + modals
  const [courts, setCourts] = useState([]);
  const [loadingCourts, setLoadingCourts] = useState(false);
  const [courtListVisible, setCourtListVisible] = useState(false);
  const [mapSelectVisible, setMapSelectVisible] = useState(false);
  const [highlightedCourt, setHighlightedCourt] = useState(null); 

  // selected court (if user chooses court from list or map) -> fills courtId/address/location
  const [selectedCourt, setSelectedCourt] = useState(null);

  // pick image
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

  // date formatting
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

  // Fetch courts (list) from BE
  useEffect(() => {
    fetchCourts();
  }, []);

  const fetchCourts = async () => {
    setLoadingCourts(true);
    try {
      const res = await fetch(`${API_URL}/api/courts`);
      const data = await res.json();
      // BE may return array or object -> be defensive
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

  // When user selects a court from list or map, fill address + marker + selectedCourt
  const chooseCourt = (court) => {
    setSelectedCourt(court);
    setAddress(court.address || court.name || "");
    setMarker({ latitude: court.lat, longitude: court.lng });
    setCourtListVisible(false);
    setMapSelectVisible(false);
  };

  // Submit slot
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

      // --- TẠO FORM DATA ---
      let formData = new FormData();

      // append fields
      Object.entries(fields).forEach(([key, value]) => {
        formData.append(key, value);
      });

      // append images (expo-image-picker uri)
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
          // KHÔNG ĐƯỢC set Content-Type tay -> fetch tự đặt boundary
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
      // reset form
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

  // UI render helpers
  const renderCourtItem = ({ item }) => (
    <TouchableOpacity style={localStyles.courtItem} onPress={() => chooseCourt(item)}>
      <Image
        source={{ uri: item.images && item.images.length > 0 ? item.images[0] : "https://placehold.co/80x80" }}
        style={localStyles.courtThumb}
      />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={{ fontWeight: "600" }}>{item.name}</Text>
        <Text style={{ color: "#666", fontSize: 12 }}>{item.address}</Text>
        <Text style={{ color: "#666", fontSize: 12, marginTop: 6 }}>
          Giá từ: {item.priceRange?.min ? item.priceRange.min.toLocaleString() : "—"}đ
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.wrapper}>
      <View style={[styles.header, { backgroundColor: theme.sectionBg }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons
            name="chevron-back"
            size={24}
            color={darkMode ? AppColors.secondaryLight : AppColors.primary}
          />
        </TouchableOpacity>
        <Typography
          variant="heading2"
          style={[styles.headerTitle, { color: theme.textPrimary }]}
        >
          Đăng slot vãng lai
        </Typography>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 160 }} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          {/* Tên Slot */}
          <Input
            label={
              <>
                Tên slot / Tiêu đề <Typography style={styles.star}>*</Typography>
              </>
            }
            placeholder="VD: Slot cầu lông tối Thứ 7 – Quận 10"
            value={title}
            onChangeText={setTitle}
          />

          {/* Ngày & Giờ */}
          <View style={styles.labelWithIconContainer}>
            <Image source={require("../images/slot/lich.png")} style={styles.labelIcon} />
            <Typography variant="label">
              Ngày & Giờ <Typography style={styles.star}>*</Typography>
            </Typography>
          </View>

          {/* Ngày chơi */}
          <Input
            label="Ngày chơi"
            value={date ? formatDate(date) : ""}
            onFocus={() => setShowDatePicker(true)}
            placeholder="Chọn ngày"
            labelStyle={styles.labelPlaceholderColor}
          />
          {showDatePicker && (
            <DateTimePicker value={date || new Date()} mode="date" display="default" onChange={handleDateChange} />
          )}

          {/* Giờ bắt đầu & Giờ kết thúc */}
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Input
                label="Giờ bắt đầu"
                placeholder="Chọn giờ"
                labelStyle={styles.labelPlaceholderColor}
                value={startTime ? startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                editable={false}
                rightIcon={
                  <TouchableOpacity onPress={() => setShowStartPicker(true)}>
                    <Feather name="clock" size={18} color="#004528" />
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
                labelStyle={styles.labelPlaceholderColor}
                value={endTime ? endTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                editable={false}
                rightIcon={
                  <TouchableOpacity onPress={() => setShowEndPicker(true)}>
                    <Feather name="clock" size={18} color="#004528" />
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

          {/* Địa chỉ / chọn sân */}
          <View style={{ marginBottom: 8 }}>
            <Typography variant="label">
              <View style={styles.labelWithIconContainer}>
                <Image
                  source={require("../images/slot/dinhvi.png")}
                  style={styles.labelIcon}
                />
                <Typography variant="label">
                  Địa chỉ sân <Typography style={styles.star}>*</Typography>
                </Typography>
              </View>
            </Typography>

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

            {/* Nút chọn trên bản đồ */}
            <TouchableOpacity
              style={styles.mapBtn}
              onPress={() => setMapSelectVisible(true)}
            >
              <View style={styles.labelWithIconContainer}>
                <Image
                  source={require("../images/slot/bando.png")}
                  style={styles.labelIcon}
                />
                <Typography variant="mediumText" style={{ marginLeft: 5 }}>
                  Chọn trên bản đồ
                </Typography>
              </View>
            </TouchableOpacity>
          </View>

          {/* Trình độ & Loại cầu */}
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <View style={styles.labelWithIconContainer}>
                <Image source={require("../images/slot/muiten.png")} style={styles.labelIcon} />
                <Typography variant="label">
                  Trình độ <Typography style={styles.star}>*</Typography>
                </Typography>
              </View>
              <TouchableOpacity style={styles.timeBox} onPress={() => setShowLevelModal(true)}>
                <Typography variant="regularText" style={styles.selectText}>
                  {selectedLevel || "Chọn trình độ"}
                </Typography>
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1 }}>
              <View style={styles.labelWithIconContainer}>
                <Image source={require("../images/slot/nguoi.png")} style={styles.labelIcon} />
                <Typography variant="label">
                  Loại cầu <Typography style={styles.star}>*</Typography>
                </Typography>
              </View>
              <TouchableOpacity style={styles.timeBox} onPress={() => setShowShuttleModal(true)}>
                <Typography variant="regularText" style={styles.selectText}>
                  {selectedShuttle || "Chọn loại"}
                </Typography>
              </TouchableOpacity>
            </View>
          </View>

          {/* Modals for level/shuttle */}
          <Modal visible={showLevelModal} transparent animationType="fade">
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <Typography variant="label">Chọn trình độ</Typography>
                {["Người mới", "Trung bình", "Cao cấp"].map((level, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={styles.optionItem}
                    onPress={() => {
                      setSelectedLevel(level);
                      setShowLevelModal(false);
                    }}
                  >
                    <Typography variant="regularText">{level}</Typography>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Modal>

          <Modal visible={showShuttleModal} transparent animationType="fade">
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <Typography variant="label">Chọn loại cầu</Typography>
                {["Nhựa", "Lông vũ"].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={styles.optionItem}
                    onPress={() => {
                      setSelectedShuttle(type);
                      setShowShuttleModal(false);
                    }}
                  >
                    <Typography variant="regularText">{type}</Typography>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Modal>

          {/* Số người thiếu & Giá tiền */}
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <View style={styles.labelWithIconContainer}>
                <Image source={require("../images/slot/nguoi.png")} style={styles.labelIcon} />
                <Typography variant="label">
                  Số người thiếu <Typography style={styles.star}>*</Typography>
                </Typography>
              </View>
              <Input placeholder="0" keyboardType="numeric" value={missing} onChangeText={setMissing} style={{ height: 44 }} />
            </View>

            <View style={{ flex: 1 }}>
              <Typography variant="label">
                Giá tiền/người <Typography style={styles.star}>*</Typography>
              </Typography>
              <View style={styles.inputWrapper}>
                <TextInput placeholder="0" placeholderTextColor="#999" keyboardType="numeric" value={price} onChangeText={setPrice} style={styles.priceInput} />
                <Text style={styles.regularText}>₫</Text>
              </View>
            </View>
          </View>

          {/* Mô tả */}
          <Input label="Mô tả thêm" placeholder="Chia sẻ thêm về slot của bạn..." value={description} onChangeText={setDescription} multiline numberOfLines={4} style={{ height: 100, textAlignVertical: "top" }} />
          <Typography variant="smallText" style={styles.limit}>
            Tối đa 500 ký tự
          </Typography>

          {/* Ảnh sân */}
          <View style={styles.labelWithIconContainer}>
            <Image source={require("../images/slot/camera.png")} style={styles.labelIconFeather} />
            <View style={{ justifyContent: "center" }}>
              <Typography variant="label" style={styles.label}>
                Ảnh sân (Tùy chọn)
              </Typography>
            </View>
          </View>

          <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
            <Feather name="camera" size={26} color="#004528" />
            <Typography variant="mediumText" style={{ marginTop: 5 }}>
              Chọn ảnh từ thư viện
            </Typography>
            <Typography variant="smallText" style={styles.subText}>
              Tối đa 5 ảnh
            </Typography>

            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 10 }}>
              {images.map((uri, index) => (
                <Image key={index} source={{ uri }} style={{ width: 60, height: 60, marginRight: 5, marginBottom: 5, borderRadius: 8 }} />
              ))}
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.tipBox}>
          <Typography variant="regularText" style={styles.tipText}>
            💡 Mẹo: Slot có thông tin đầy đủ và ảnh đẹp sẽ thu hút nhiều người tham gia hơn!
          </Typography>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Button title="Hủy" variant="outline" onPress={() => navigation.goBack()} style={{ flex: 1, marginRight: 10 }} fullWidth />
        <Button title="Đăng slot" onPress={submitSlot} style={{ flex: 1, marginLeft: 10 }} fullWidth />
      </View>

      {/* ---------------------------
          COURT LIST MODAL
      ---------------------------- */}
      <Modal visible={courtListVisible} animationType="slide">
        <View style={{ flex: 1 }}>
          <View style={{ padding: 12, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderColor: "#eee" }}>
            <TouchableOpacity onPress={() => setCourtListVisible(false)}>
              <Ionicons name="chevron-back" size={22} />
            </TouchableOpacity>
            <Text style={{ fontWeight: "700", marginLeft: 12 }}>Chọn sân</Text>
          </View>

          {loadingCourts ? (
            <ActivityIndicator size="large" style={{ marginTop: 40 }} />
          ) : (
            <FlatList data={courts} keyExtractor={(i) => i._id} renderItem={renderCourtItem} contentContainerStyle={{ padding: 12 }} />
          )}
        </View>
      </Modal>

      {/* ---------------------------
          MAP SELECT MODAL (show all courts)
      ---------------------------- */}
      <Modal visible={mapSelectVisible} animationType="slide">
        <View style={{ flex: 1 }}>
          <View style={{ height: 56, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, borderBottomWidth: 1, borderColor: "#eee" }}>
            <TouchableOpacity onPress={() => setMapSelectVisible(false)}>
              <Ionicons name="chevron-back" size={22} />
            </TouchableOpacity>
            <Text style={{ fontWeight: "700", marginLeft: 12, flex: 1 }}>Chọn sân trên bản đồ</Text>

            <TouchableOpacity
              onPress={() => {
                if (highlightedCourt) chooseCourt(highlightedCourt);
                else if (marker) {
                  // allow using manual marker if highlighted not chosen
                  setSelectedCourt(null);
                  setAddress(marker ? `Lat: ${marker.latitude.toFixed(5)}, Lng: ${marker.longitude.toFixed(5)}` : "");
                  setMapSelectVisible(false);
                } else {
                  Alert.alert("Chưa chọn sân", "Hãy chạm vào 1 marker sân hoặc đặt 1 vị trí trên bản đồ.");
                }
              }}
              style={{ paddingHorizontal: 12, paddingVertical: 6, backgroundColor: "#004528", borderRadius: 8 }}
            >
              <Text style={{ color: "#fff" }}>{highlightedCourt ? "Chọn sân này" : "Chọn vị trí"}</Text>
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

          {/* optional bottom preview */}
          <View style={{ padding: 12, borderTopWidth: 1, borderColor: "#eee" }}>
            {highlightedCourt ? (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Image source={{ uri: highlightedCourt.images?.[0] || "https://placehold.co/80x80" }} style={{ width: 72, height: 72, borderRadius: 8 }} />
                <View style={{ marginLeft: 10, flex: 1 }}>
                  <Text style={{ fontWeight: "700" }}>{highlightedCourt.name}</Text>
                  <Text style={{ color: "#666" }}>{highlightedCourt.address}</Text>
                  <Text style={{ marginTop: 6 }}>Giá từ: {highlightedCourt.priceRange?.min?.toLocaleString() || "—"}đ</Text>
                </View>
              </View>
            ) : marker ? (
              <Text>Vị trí đã chọn: {marker.latitude.toFixed(5)}, {marker.longitude.toFixed(5)}</Text>
            ) : (
              <Text>Chạm vào 1 marker để xem chi tiết hoặc chạm vào bản đồ để đặt vị trí.</Text>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ============== STYLES (kế thừa authStyles) ==============
const localStyles = StyleSheet.create({
  courtItem: {
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  courtThumb: { width: 80, height: 80, borderRadius: 8, backgroundColor: "#f2f2f2" },
});

export const styles = StyleSheet.create({
  labelWithIconContainer: { flexDirection: "row", alignItems: "center" },
  labelIcon: { width: 18, height: 18, marginRight: 5, marginTop: -4 },
  labelIconFeather: { width: 18, height: 18, marginRight: 5, marginTop: -10 },
  wrapper: {
    flex: 1,
    backgroundColor: "transparent",
  },
  labelPlaceholderColor: { color: "rgba(88, 79, 72, 0.64)" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "white",
  },  
  headerTitle: {
    flex: 1,
    textAlign: "center",
  },
  container: { padding: 10 },
  label: { ...authStyles.label },
  star: { color: "red" },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  modalContainer: { ...authStyles.safeArea, backgroundColor: "rgba(0,0,0,0.3)", justifyContent: "center", alignItems: "center" },
  modalContent: { backgroundColor: "#fff", borderRadius: 12, padding: 20, width: "80%" },
  optionItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#eee" },
  timeBox: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 0.5, borderColor: "#000000", borderRadius: 10, padding: 10, backgroundColor: "#fff", marginTop: 2 },
  selectText: { marginTop: 2, color: "rgba(31,22,15,0.64)" },
  inputWrapper: { flexDirection: "row", alignItems: "center", borderWidth: 0.5, borderColor: "#000000", borderRadius: 10, backgroundColor: "white", paddingHorizontal: 10, marginTop: 10, height: 44 },
  priceInput: { flex: 1, borderWidth: 0, paddingVertical: 10, fontFamily: FONT_FAMILY?.regular || "Montserrat-Regular", fontSize: 14, color: "#333" },
  regularText: { fontFamily: FONT_FAMILY?.regular || "Montserrat-Regular", fontSize: 14, color: "#000000" },
  mapBtn: { flexDirection: "row", justifyContent: "center", padding: 10, borderWidth: 0.5, borderColor: "#000000", borderRadius: 10, marginBottom: 12 },
  subText: { fontSize: 12, color: "#777", marginTop: 4 },
  tipBox: { backgroundColor: "#E6FFF2", padding: 12, borderRadius: 12, borderColor: "#BFF2D6", borderWidth: 1 },
  tipText: { fontSize: 13, color: "#08875D" },
  limit: { fontSize: 12, color: "#888", marginBottom: 12 },
  uploadBox: { height: 150, borderWidth: 0.5, borderColor: "#000000", borderRadius: 12, justifyContent: "center", alignItems: "center", backgroundColor: "white", marginBottom: 12 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", padding: 10, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "rgba(0,0,0,0.08)" },
  card: { backgroundColor: AppColors.white, borderRadius: 14, padding: 16, marginHorizontal: 0, marginBottom: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 3 },
  uploadBox: { height: 150, borderWidth: 1, borderColor: "rgba(0,0,0,0.08)", borderRadius: 12, justifyContent: "center", alignItems: "center", backgroundColor: "white", marginBottom: 12 },
});
