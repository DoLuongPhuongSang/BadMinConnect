import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import React from "react";
import { useNavigation } from "@react-navigation/native";

const HomeScreen = () => {
  const navigation = useNavigation();

  const buttons = [
    { label: "Chat Screen", route: "ChatScreen" },
    { label: "Payment Screen", route: "PaymentScreen" },
    { label: "Profile Screen", route: "ProfileScreen" },
    { label: "Search Screen", route: "SearchScreen" },
    { label: "PostSlotScreen", route: "PostSlotScreen" },
    { label: "Slot Detail", route: "SlotDetail" },
    { label: "PlayerList", route: "PlayerList" },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏠 Home</Text>

      {buttons.map((btn) => (
        <TouchableOpacity
          key={btn.route}
          style={styles.button}
          onPress={() => navigation.navigate(btn.route)}
        >
          <Text style={styles.btnText}>{btn.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
  },
  button: {
    width: "80%",
    paddingVertical: 14,
    backgroundColor: "#5F8F3C",
    borderRadius: 10,
    marginVertical: 6,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
