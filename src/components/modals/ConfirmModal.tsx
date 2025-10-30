import React from "react";
import { View, Text, Modal, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "../ui/Button";

interface ConfirmModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ visible, onCancel, onConfirm }) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.center}>
        <View style={styles.modalBox}>
          <Ionicons name="help-circle-outline" size={80} color="#FF4B3A" />
          <Text style={styles.modalText}>Bạn vui lòng xác nhận thanh toán</Text>

          <View style={styles.row}>
            <Button
              title="Quay lại"
              variant="outline"
              style={{ flex: 1, marginRight: 8 }}
              onPress={onCancel}
            />
            <Button
              title="Xác nhận"
              style={{ flex: 1, marginLeft: 8 }}
              onPress={onConfirm}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  modalBox: {
    width: "85%",
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  modalText: { fontSize: 17, textAlign: "center", marginVertical: 16 },
  row: { flexDirection: "row", width: "100%", justifyContent: "space-between", marginTop: 10 },
});
