import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { Button } from "../components/ui/Button";
import { ConfirmModal } from "../components/modals/ConfirmModal";
import { SuccessModal } from "../components/modals/SuccessModal";

export default function PaymentScreen() {
  const [confirmModal, setConfirmModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);

  return (
    <View style={styles.screen}>
      <Button title="Thanh toán" onPress={() => setConfirmModal(true)} />

      <ConfirmModal
        visible={confirmModal}
        onCancel={() => setConfirmModal(false)}
        onConfirm={() => {
          setConfirmModal(false);
          setSuccessModal(true);
        }}
      />

      <SuccessModal
        visible={successModal}
        onClose={() => setSuccessModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center" },
});
