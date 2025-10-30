import React from "react";
import { View, Text, Modal, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "../ui/Button";

interface SuccessModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({ visible, onClose }) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.center}>
        <View style={styles.successBox}>
          <Ionicons name="checkmark-circle-outline" size={80} color="#34D399" />
          <Text style={styles.successText}>Chúc mừng bạn đã thanh toán thành công</Text>
          <Button title="Đóng" fullWidth style={{ marginTop: 10 }} onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  successBox: {
    width: "85%",
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
  },
  successText: { fontSize: 17, textAlign: "center", marginVertical: 16 },
});
