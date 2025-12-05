import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Modal,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";

interface PostSlotScreenProps {
  navigation: any;
}

const PostSlotScreen: React.FC<PostSlotScreenProps> = ({ navigation }) => {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date());
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [address, setAddress] = useState("");
  const [skillLevel, setSkillLevel] = useState("");
  const [playType, setPlayType] = useState("");
  const [missingPlayers, setMissingPlayers] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [showPlayTypeModal, setShowPlayTypeModal] = useState(false);

  const skillLevels = ["Người mới", "Trung bình", "Chuyên nghiệp", "Cao cấp"];
  const playTypes = ["Đánh đơn", "Đánh đôi", "Đánh hỗn hợp"];

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString("vi-VN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (time: Date): string => {
    return time.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderModal = (
    visible: boolean,
    setVisible: (value: boolean) => void,
    title: string,
    options: string[],
    selectedValue: string,
    onSelect: (value: string) => void
  ) => (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{title}</Text>
          <FlatList
            data={options}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.modalOption}
                onPress={() => {
                  onSelect(item);
                  setVisible(false);
                }}
              >
                <Text style={styles.modalOptionText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity
            style={styles.modalClose}
            onPress={() => setVisible(false)}
          >
            <Text style={styles.modalCloseText}>Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={20} color="#0A0A0A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Đăng slot vãng lai</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.formCard}>
          {/* Title Field */}
          <View style={styles.field}>
            <View style={styles.labelContainer}>
              <Text style={styles.label}>Tên slot / Tiêu đề</Text>
              <Text style={styles.required}>*</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="VD: Slot cầu lông tối Thứ 7 – Quận 10"
              placeholderTextColor="#717182"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Date & Time Section */}
          <View style={styles.field}>
            <View style={styles.labelContainer}>
              <Ionicons name="calendar-outline" size={16} color="#0D9488" />
              <Text style={styles.label}>Ngày & Giờ</Text>
              <Text style={styles.required}>*</Text>
            </View>

            {/* Date Picker */}
            <View style={styles.subField}>
              <Text style={styles.subLabel}>Ngày chơi</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.inputText}>
                  {formatDate(date)}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Time Pickers */}
            <View style={styles.timeRow}>
              <View style={styles.timeField}>
                <Text style={styles.subLabel}>Giờ bắt đầu</Text>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => setShowStartTimePicker(true)}
                >
                  <Text style={styles.inputText}>
                    {formatTime(startTime)}
                  </Text>
                  <Ionicons name="time-outline" size={16} color="#717182" />
                </TouchableOpacity>
              </View>
              <View style={styles.timeField}>
                <Text style={styles.subLabel}>Giờ kết thúc</Text>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => setShowEndTimePicker(true)}
                >
                  <Text style={styles.inputText}>
                    {formatTime(endTime)}
                  </Text>
                  <Ionicons name="time-outline" size={16} color="#717182" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Address Field */}
          <View style={styles.field}>
            <View style={styles.labelContainer}>
              <Ionicons name="location-outline" size={16} color="#0D9488" />
              <Text style={styles.label}>Địa chỉ sân</Text>
              <Text style={styles.required}>*</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Nhập địa chỉ sân cầu lông"
              placeholderTextColor="#717182"
              value={address}
              onChangeText={setAddress}
            />
            <TouchableOpacity style={styles.mapButton}>
              <Ionicons name="map-outline" size={16} color="#0A0A0A" />
              <Text style={styles.mapButtonText}>Chọn trên bản đồ</Text>
            </TouchableOpacity>
          </View>

          {/* Skill Level & Play Type */}
          <View style={styles.row}>
            <View style={styles.halfField}>
              <View style={styles.labelContainer}>
                <Ionicons name="barbell-outline" size={16} color="#0D9488" />
                <Text style={styles.label}>Trình độ</Text>
                <Text style={styles.required}>*</Text>
              </View>
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowSkillModal(true)}
              >
                <Text style={styles.inputText}>
                  {skillLevel || "Chọn trình độ"}
                </Text>
                <Ionicons name="chevron-down" size={16} color="#717182" />
              </TouchableOpacity>
            </View>
            <View style={styles.halfField}>
              <View style={styles.labelContainer}>
                <Ionicons name="people-outline" size={16} color="#0D9488" />
                <Text style={styles.label}>Loại cầu</Text>
                <Text style={styles.required}>*</Text>
              </View>
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowPlayTypeModal(true)}
              >
                <Text style={styles.inputText}>
                  {playType || "Chọn loại"}
                </Text>
                <Ionicons name="chevron-down" size={16} color="#717182" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Missing Players & Price */}
          <View style={styles.row}>
            <View style={styles.halfField}>
              <View style={styles.labelContainer}>
                <Ionicons name="people-outline" size={16} color="#0D9488" />
                <Text style={styles.label}>Số người thiếu</Text>
                <Text style={styles.required}>*</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#717182"
                keyboardType="numeric"
                value={missingPlayers}
                onChangeText={setMissingPlayers}
              />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.label}>Giá tiền/người</Text>
              <Text style={styles.required}>*</Text>
              <View style={styles.priceInput}>
                <TextInput
                  style={styles.priceTextInput}
                  placeholder="0"
                  placeholderTextColor="#717182"
                  keyboardType="numeric"
                  value={price}
                  onChangeText={setPrice}
                />
                <Text style={styles.currency}>đ</Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <View style={styles.field}>
            <Text style={styles.label}>Mô tả thêm</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Chia sẻ thêm về slot của bạn: trình độ mong muốn, phong cách chơi, yêu cầu đặc biệt..."
              placeholderTextColor="#717182"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
            />
            <Text style={styles.characterLimit}>Tối đa 500 ký tự</Text>
          </View>

          {/* Image Upload */}
          <View style={styles.field}>
            <View style={styles.labelContainer}>
              <Ionicons name="camera-outline" size={16} color="#0D9488" />
              <Text style={styles.label}>Ảnh sân (Tùy chọn)</Text>
            </View>
            <TouchableOpacity style={styles.uploadArea}>
              <Ionicons name="camera" size={26} color="#717182" />
              <Text style={styles.uploadText}>Chọn ảnh từ thư viện</Text>
              <Text style={styles.uploadSubText}>Tối đa 5 ảnh</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tip Box */}
        <View style={styles.tipBox}>
          <Text style={styles.tipEmoji}>💡</Text>
          <Text style={styles.tipText}>
            Mẹo: Slot có thông tin đầy đủ và ảnh đẹp sẽ thu hút nhiều người tham gia hơn!
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Huỷ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.postButton}>
          <Text style={styles.postButtonText}>Đăng slot</Text>
        </TouchableOpacity>
      </View>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setDate(selectedDate);
          }}
        />
      )}

      {/* Start Time Picker */}
      {showStartTimePicker && (
        <DateTimePicker
          value={startTime}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowStartTimePicker(false);
            if (selectedTime) setStartTime(selectedTime);
          }}
        />
      )}

      {/* End Time Picker */}
      {showEndTimePicker && (
        <DateTimePicker
          value={endTime}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowEndTimePicker(false);
            if (selectedTime) setEndTime(selectedTime);
          }}
        />
      )}

      {/* Modals */}
      {renderModal(
        showSkillModal,
        setShowSkillModal,
        "Chọn trình độ",
        skillLevels,
        skillLevel,
        setSkillLevel
      )}
      {renderModal(
        showPlayTypeModal,
        setShowPlayTypeModal,
        "Chọn loại cầu",
        playTypes,
        playType,
        setPlayType
      )}
    </SafeAreaView>
  );
};

export default PostSlotScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.10)",
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 24,
  },
  scrollView: {
    flex: 1,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    margin: 16,
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  field: {
    marginBottom: 20,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 14,
    marginLeft: 8,
  },
  required: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#D4183D",
    lineHeight: 14,
    marginLeft: 4,
  },
  input: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F3F3F5",
    borderRadius: 8,
    borderWidth: 1.25,
    borderColor: "rgba(0, 0, 0, 0.10)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    minHeight: 36,
  },
  inputText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
  },
  subField: {
    marginBottom: 12,
  },
  subLabel: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 20,
    marginBottom: 6,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeField: {
    flex: 1,
    marginRight: 8,
  },
  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 8,
    borderWidth: 1.25,
    borderColor: "rgba(0, 0, 0, 0.10)",
    paddingVertical: 8,
    marginTop: 8,
  },
  mapButtonText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 20,
    marginLeft: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  halfField: {
    flex: 1,
    marginRight: 8,
  },
  priceInput: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F3F5",
    borderRadius: 8,
    borderWidth: 1.25,
    borderColor: "rgba(0, 0, 0, 0.10)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    minHeight: 36,
  },
  priceTextInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
  },
  currency: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    marginLeft: 4,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
    paddingTop: 8,
  },
  characterLimit: {
    fontSize: 12,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 16,
    marginTop: 4,
  },
  uploadArea: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F3F5",
    borderRadius: 10,
    borderWidth: 1.25,
    borderColor: "rgba(0, 0, 0, 0.10)",
    paddingVertical: 25,
    paddingHorizontal: 16,
  },
  uploadText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 20,
    marginTop: 5,
  },
  uploadSubText: {
    fontSize: 12,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 16,
    marginTop: 4,
  },
  tipBox: {
    backgroundColor: "#F0FDFA",
    borderRadius: 14,
    borderWidth: 1.25,
    borderColor: "rgba(0, 0, 0, 0.10)",
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  tipEmoji: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0D9488",
    lineHeight: 20,
    marginRight: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0D9488",
    lineHeight: 20,
  },
  bottomContainer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 17,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1.25,
    borderTopColor: "rgba(0, 0, 0, 0.10)",
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    borderRadius: 8,
    borderWidth: 1.25,
    borderColor: "rgba(0, 0, 0, 0.10)",
    paddingVertical: 12,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 20,
  },
  postButton: {
    flex: 1,
    backgroundColor: "#0D9488",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  postButtonText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#FFFFFF",
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    width: "80%",
    maxHeight: "60%",
  },
  modalTitle: {
    fontSize: 16,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 24,
    marginBottom: 16,
    textAlign: "center",
  },
  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.10)",
  },
  modalOptionText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 20,
  },
  modalClose: {
    marginTop: 16,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalCloseText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0D9488",
    lineHeight: 20,
  },
});
