import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

const BookingTimePicker = ({ visible, onClose, onConfirm }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  const handleConfirm = () => {
    const startHour = startTime.getHours();
    const endHour = endTime.getHours();

    if (startHour < 6 || endHour > 22) {
      alert("Giờ chơi chỉ trong khoảng 6:00 - 22:00!");
      return;
    }
    if (endTime <= startTime) {
      alert("Giờ kết thúc phải sau giờ bắt đầu!");
      return;
    }

    onConfirm({
      date: selectedDate,
      startTime,
      endTime,
    });
    onClose();
  };

  const onDateChange = (event, date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (date) {
      setSelectedDate(date);
    }
  };

  const onStartTimeChange = (event, time) => {
    setShowStartTimePicker(Platform.OS === "ios");
    if (time) {
      setStartTime(time);
    }
  };

  const onEndTimeChange = (event, time) => {
    setShowEndTimePicker(Platform.OS === "ios");
    if (time) {
      setEndTime(time);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Chọn thời gian đặt sân</Text>

          {/* Chọn ngày */}
          <TouchableOpacity
            style={styles.selector}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.label}>Ngày:</Text>
            <Text style={styles.value}>
              {selectedDate.toLocaleDateString("vi-VN")}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={onDateChange}
              minimumDate={new Date()}
              locale="vi-VN"
            />
          )}

          {/* Chọn giờ bắt đầu */}
          <TouchableOpacity
            style={styles.selector}
            onPress={() => setShowStartTimePicker(true)}
          >
            <Text style={styles.label}>Giờ bắt đầu:</Text>
            <Text style={styles.value}>
              {startTime.getHours().toString().padStart(2, "0")}:
              {startTime.getMinutes().toString().padStart(2, "0")}
            </Text>
          </TouchableOpacity>

          {showStartTimePicker && (
            <DateTimePicker
              value={startTime}
              mode="time"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={onStartTimeChange}
              minuteInterval={30}
              locale="vi-VN"
            />
          )}

          {/* Chọn giờ kết thúc */}
          <TouchableOpacity
            style={styles.selector}
            onPress={() => setShowEndTimePicker(true)}
          >
            <Text style={styles.label}>Giờ kết thúc:</Text>
            <Text style={styles.value}>
              {endTime.getHours().toString().padStart(2, "0")}:
              {endTime.getMinutes().toString().padStart(2, "0")}
            </Text>
          </TouchableOpacity>

          {showEndTimePicker && (
            <DateTimePicker
              value={endTime}
              mode="time"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={onEndTimeChange}
              minuteInterval={30}
              locale="vi-VN"
            />
          )}

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.buttonText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirm}
            >
              <Text style={styles.buttonText}>Xác nhận</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default BookingTimePicker;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "white",
    padding: 20,
    width: "90%",
    borderRadius: 16,
    maxHeight: "80%",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  selector: {
    padding: 16,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#f9f9f9",
  },
  label: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#95a5a6",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  confirmButton: {
    flex: 1,
    backgroundColor: "#4CAF50",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
