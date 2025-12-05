import { useState } from "react";
import { View, ScrollView, TouchableOpacity, StyleSheet, Platform, Modal, TextInput, Text, Image} from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { Button } from "../components/ui/Button";
import { Typography } from "../components/ui/Typography";
import { Input } from "../components/ui/Input";
import DateTimePicker from "@react-native-community/datetimepicker";
import { FONT_FAMILY } from "../components/ui/Typography";
import { styles as authStyles } from "../styles/authStyles";
import { useNavigation } from "@react-navigation/native";
import MapView, { Marker } from 'react-native-maps';
import * as ImagePicker from 'expo-image-picker';
import { AppColors } from "../constants/theme";
import * as FileSystem from "expo-file-system";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function PostSlotScreen() {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");

  const [address, setAddress] = useState("");
  const [missing, setMissing] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

    // Thêm các state cho Trình độ & Loại cầu
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedShuttle, setSelectedShuttle] = useState("");
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showShuttleModal, setShowShuttleModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Chọn bản đồ
  const [showMap, setShowMap] = useState(false);
  const [marker, setMarker] = useState(null);
  const handleDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(false);
    setDate(currentDate); // Cập nhật ngày đã chọn
  };

  const formatDate = (date) => {
    if (!date) return "";
    return date.toLocaleDateString(); // Định dạng ngày theo định dạng địa phương
  };
  const navigation = useNavigation();
  const [images, setImages] = useState([]); // Lưu nhiều ảnh
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert("Cần quyền truy cập ảnh!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType.Images, 
      allowsMultipleSelection: true, // Chọn nhiều ảnh
      quality: 1,
    });

    if (!result.canceled) {
      const selected = result.assets.map(asset => asset.uri);
      setImages(prev => [...prev, ...selected].slice(0, 5)); // Giới hạn tối đa 5 ảnh
    }
  };
  //hàm chuyển uri sang base64
  const uriToBase64 = async (uri) => {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return `data:image/jpeg;base64,${base64}`;
  };

  const submitSlot = async () => {
    if (!title || !date || !startTime || !endTime || !address ||
        !selectedLevel || !selectedShuttle || !missing || !price) {
      alert("Vui lòng nhập đầy đủ thông tin bắt buộc!");
      return;
    }

    const token = await AsyncStorage.getItem("token");
    if (!token) {
      alert("Bạn chưa đăng nhập!");
      return;
    }

    // Convert images
    let base64Images = [];
    for (let img of images) {
      const base64 = await uriToBase64(img);
      base64Images.push(base64);
    }

    const body = {
      courtId: null,
      title,
      description,
      date: date.toISOString().split("T")[0],   // ⭐ FIX DATE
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

      images: base64Images,

      address,
      location: {
        type: "Point",
        coordinates: [
          marker ? marker.longitude : 0,
          marker ? marker.latitude : 0,
        ],
      },
    };

    try {
      const API_URL = process.env.EXPO_PUBLIC_API_URL;

      const response = await fetch(`${API_URL}/api/slots`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        console.log("Server error:", data);
        alert("Lỗi đăng slot: " + data.message);
        return;
      }

      alert("Đăng slot thành công!");
      navigation.goBack();
    } catch (err) {
      console.log(err);
      alert("Không thể kết nối server!");
    }
  };

  return (
    <View style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} />
        </TouchableOpacity>
        <Typography variant="heading2" style={styles.headerTitle}>
          Đăng slot vãng lai
        </Typography>
        <View/>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 150 }}
        keyboardShouldPersistTaps="handled"
      >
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
          <Image
            source={require("../images/slot/lich.png")}
            style={styles.labelIcon}
          />
          <Typography variant="label">
            Ngày & Giờ <Typography style={styles.star}>*</Typography>
          </Typography>
        </View>

        {/* Ngày chơi */}
        <Input
          label="Ngày chơi"
          value={date ? formatDate(date) : ""} // Định dạng ngày để hiển thị
          onFocus={() => setShowDatePicker(true)} // Mở DatePicker khi nhấn vào Input
          placeholder="Chọn ngày"
          labelStyle={styles.labelPlaceholderColor}
        />

        {showDatePicker && (
          <DateTimePicker
            value={date ? new Date(date) : new Date()} // Giá trị mặc định là ngày hiện tại
            mode="date"
            display="default"
            onChange={handleDateChange}
          />
        )}

        {/* Giờ bắt đầu & Giờ kết thúc */}
        <View style={styles.row}>
          {/* Giờ bắt đầu */}
          <View style={{ flex: 1, marginRight: 8 }}>
            <Input
              label="Giờ bắt đầu"
              placeholder="Chọn giờ"
              labelStyle={styles.labelPlaceholderColor}
              value={
                startTime
                  ? startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                  : ""
              }
              editable={false}
              rightIcon={
                <TouchableOpacity onPress={() => setShowStartPicker(true)}>
                  <Feather name="clock" size={18} color="#004528" />
                </TouchableOpacity>
              }
              onPressIn={() => setShowStartPicker(true)} // nhấn vào input cũng mở chọn giờ
            />
            {showStartPicker && (
              <DateTimePicker
                value={startTime || new Date()}
                mode="time"
                is24Hour={true}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(event, selectedTime) => {
                  setShowStartPicker(false);
                  if (selectedTime) setStartTime(selectedTime);
                }}
              />
            )}
          </View>

          {/* Giờ kết thúc */}
          <View style={{ flex: 1 }}>
            <Input
              label="Giờ kết thúc"
              placeholder="Chọn giờ"
              labelStyle={styles.labelPlaceholderColor}
              value={
                endTime
                  ? endTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                  : ""
              }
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
                onChange={(event, selectedTime) => {
                  setShowEndPicker(false);
                  if (selectedTime) setEndTime(selectedTime);
                }}
              />
            )}
          </View>
        </View>


        {/* Địa chỉ */}
        <Input
          label={
            <>
              <View style={styles.labelWithIconContainer}>
                <Image
                  source={require("../images/slot/dinhvi.png")}
                  style={styles.labelIcon}
                />
                <Typography variant="label">
                  Địa chỉ sân <Typography style={styles.star}>*</Typography>
                </Typography>
              </View>
            </>
          }
          placeholder="Nhập địa chỉ sân cầu lông"
          value={address}
          onChangeText={setAddress}
        />

        <TouchableOpacity
          style={styles.mapBtn}
          onPress={() => setShowMap(true)}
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

        {showMap && (
          <Modal visible={showMap} animationType="slide">
            <View style={{ flex: 1 }}>
              <MapView
                style={{ flex: 1 }}
                initialRegion={{
                  latitude: 10.762622, // ví dụ trung tâm TP.HCM
                  longitude: 106.660172,
                  latitudeDelta: 0.05,
                  longitudeDelta: 0.05,
                }}
                onPress={(e) => setMarker(e.nativeEvent.coordinate)}
              >
                {marker && <Marker coordinate={marker} />}
              </MapView>

              <View style={{ flexDirection: "row", padding: 10 }}>
                <Button
                  title="Hủy"
                  variant="outline"
                  onPress={() => setShowMap(false)}
                  style={{ flex: 1, marginRight: 10 }}
                />
                <Button
                  title="Chọn vị trí"
                  onPress={() => {
                    if (marker) {
                      setAddress(`Lat: ${marker.latitude.toFixed(5)}, Lng: ${marker.longitude.toFixed(5)}`);
                    }
                    setShowMap(false);
                  }}
                  style={{ flex: 1, marginLeft: 10 }}
                />
              </View>
            </View>
          </Modal>
        )}

        {/* Trình độ & Loại cầu */}
        <View style={styles.row}>
          {/* Trình độ */}
          <View style={{ flex: 1, marginRight: 8 }}>
            <View style={styles.labelWithIconContainer}>
              <Image
                source={require("../images/slot/muiten.png")}
                style={styles.labelIcon}
              />
              <Typography variant="label">Trình độ <Typography style={styles.star}>*</Typography></Typography>
            </View>
            <TouchableOpacity
              style={styles.timeBox}
              onPress={() => setShowLevelModal(true)}
            >
              <Typography variant="regularText" style={styles.selectText}>
                {selectedLevel || 'Chọn trình độ'}
              </Typography>
            </TouchableOpacity>
          </View>

          {/* Loại cầu */}
          <View style={{ flex: 1 }}>
            <View style={styles.labelWithIconContainer}>
              <Image
                source={require("../images/slot/nguoi.png")}
                style={styles.labelIcon}
              />
              <Typography variant="label">Loại cầu <Typography style={styles.star}>*</Typography></Typography>
            </View>
            <TouchableOpacity
              style={styles.timeBox}
              onPress={() => setShowShuttleModal(true)}
            >
              <Typography variant="regularText" style={styles.selectText}>
                {selectedShuttle || 'Chọn loại'}
              </Typography>
            </TouchableOpacity>
          </View>
        </View>

        {/* Modal chọn Trình độ */}
        <Modal visible={showLevelModal} transparent animationType="fade">
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Typography variant="label">Chọn trình độ</Typography>
              {['Người mới', 'Chuyên nghiệp','Trung bình', 'Chuyên nghiệp', 'Cao cấp'].map((level, index) => (
                <TouchableOpacity
                  key={index} // Sử dụng chỉ số làm khóa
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

        {/* Modal chọn Loại cầu */}
        <Modal visible={showShuttleModal} transparent animationType="fade">
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Typography variant="label">Chọn loại cầu</Typography>
              {['Nhựa', 'Lông vũ'].map((type) => (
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
          {/* Số người thiếu */}
          <View style={{ flex: 1, marginRight: 8 }}>
            <View style={styles.labelWithIconContainer}>
              <Image
                source={require("../images/slot/nguoi.png")}
                style={styles.labelIcon}
              />
              <Typography variant="label">
                Số người thiếu <Typography style={styles.star}>*</Typography>
            </Typography>
            </View>
            <Input
              placeholder="0"
              keyboardType="numeric"
              value={missing}
              onChangeText={setMissing}
              style={{ height: 44 }}
            />
          </View>

          {/* Giá tiền/người */}
          <View style={{ flex: 1 }}>
            <Typography variant="label">
              Giá tiền/người <Typography style={styles.star}>*</Typography>
            </Typography>
            <View style={styles.inputWrapper}>
              <TextInput
                placeholder="0"
                placeholderTextColor="#999"
                keyboardType="numeric"
                value={price}
                onChangeText={setPrice}
                style={styles.priceInput}
              />
              <Text style={styles.regularText}>₫</Text>
            </View>
          </View>
        </View>

        {/* Mô tả */}
        <Input
          label="Mô tả thêm"
          placeholder="Chia sẻ thêm về slot của bạn..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          style={{ height: 100, textAlignVertical: "top" }}
        />
        <Typography variant="smallText" style={styles.limit}>
          Tối đa 500 ký tự
        </Typography>

        {/* Ảnh sân */}
        <View style={styles.labelWithIconContainer}>
          <Image
            source={require("../images/slot/camera.png")}
            style={styles.labelIconFeather}
          />
          <View style={{ justifyContent: 'center' }}> 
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
              <Image
                key={index}
                source={{ uri }}
                style={{ width: 60, height: 60, marginRight: 5, marginBottom: 5, borderRadius: 8 }}
              />
            ))}
          </View>
        </TouchableOpacity>

        </View>

        {/* Mẹo */}
        <View style={styles.tipBox}>
          <Typography variant="regularText" style={styles.tipText}>
            💡 Mẹo: Slot có thông tin đầy đủ và ảnh đẹp sẽ thu hút nhiều người
            tham gia hơn!
          </Typography>
        </View>
      </ScrollView>

      {/* Footer buttons */}
      <View style={styles.footer}>
        <Button
          title="Hủy"
          variant="outline"
          onPress={() => {}}
          style={{ flex: 1, marginRight: 10 }}
          fullWidth
        />
        <Button
          title="Đăng slot"
          onPress={submitSlot}
          style={{ flex: 1, marginLeft: 10 }}
          fullWidth
        />
      </View>
    </View>
  );
}

export const styles = StyleSheet.create({
  labelWithIconContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  labelIcon: {
    width: 18,
    height: 18,
    marginRight: 5,
    marginTop: -4, 
  },
  labelIconFeather:{
    width: 18,
    height: 18,
    marginRight: 5,
    marginTop: -10, 
  },
  wrapper: {
    ...authStyles.safeArea,
  },
  labelPlaceholderColor: {
    color: 'rgba(88, 79, 72, 0.64)',
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  headerTitle: {
    flex: 1,
    textAlign: "left",
    color: "#004528",
    marginLeft: 10,
  },

  container: {
    ...authStyles.container,
    paddingTop: 16,
  },

  // Reuse label từ authStyle
  label: {
    ...authStyles.label,
  },

  star: { color: "red" },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  // Modal chọn trình độ / loại cầu
  modalContainer: {
    ...authStyles.safeArea,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    width: "80%",
  },

  optionItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  // Ô chọn trình độ, loại cầu, giờ,...
  timeBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 0.5,
    borderColor: "#000000",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#fff",
    marginTop: 2,
  },

  selectText: {
    marginTop: 2,
    color: 'rgba(31,22,15,0.64)',
  },

  // Giá tiền / Số người
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#000000",
    borderRadius: 10,
    backgroundColor: "white",
    paddingHorizontal: 10,
    marginTop: 10,
    height: 44,
  },

  priceInput: {
    flex: 1,
    borderWidth: 0,
    paddingVertical: 10,
    fontFamily: FONT_FAMILY?.regular || "Montserrat-Regular",
    fontSize: 14,
    color: "#333",
  },

  regularText: {
    fontFamily: FONT_FAMILY?.regular || "Montserrat-Regular",
    fontSize: 14,
    color: "#000000",
  },

  mapBtn: {
    flexDirection: "row",
    justifyContent: "center",
    padding: 10,
    borderWidth: 0.5,
    borderColor: "#000000",
    borderRadius: 10,
    marginBottom: 12,
  },
  
  subText: { fontSize: 12, color: "#777", marginTop: 4 }, 
  tipBox: { backgroundColor: "#E6FFF2", padding: 12, borderRadius: 12, borderColor: "#BFF2D6", borderWidth: 1, }, 
  tipText: { fontSize: 13, color: "#08875D" },
  limit: { fontSize: 12, color: "#888", marginBottom: 12 },

  uploadBox: {
    height: 150,
    borderWidth: 0.5,
    borderColor: "#000000",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
    marginBottom: 12,
  },

  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.08)",
  },
  card: {
    backgroundColor: AppColors.white,
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 0,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  mapBtn: {
    flexDirection: "row",
    justifyContent: "center",
    padding: 10,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  uploadBox: {
    height: 150,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
    marginBottom: 12,
  },
});
