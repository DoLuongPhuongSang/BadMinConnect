import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { Ionicons, Feather, FontAwesome } from "@expo/vector-icons";
import { AppColors } from "../styles/colors"; // nếu bạn có file màu
import { AppFonts } from "../styles/fonts"; // nếu có fonts

const mockMessages = [
  {
    id: "1",
    content: "Chào bạn! Mình có thể hẹn bạn đánh cầu không?",
    timestamp: "09:30",
    isSent: false,
    isRead: true,
  },
  {
    id: "2",
    content: "Được chứ, bạn muốn đánh lúc nào?",
    timestamp: "09:32",
    isSent: true,
    isRead: true,
  },
  {
    id: "3",
    content: "Chiều nay bạn có rảnh không? Khoảng 5 giờ?",
    timestamp: "09:35",
    isSent: false,
    isRead: true,
  },
  {
    id: "4",
    content: "Chiều nay mình được. Mình đánh ở đâu nhé?",
    timestamp: "09:40",
    isSent: true,
    isRead: true,
  },
];

export default function ChatDetail({ name, isOnline, onBack }) {
  const [messages, setMessages] = useState(mockMessages);
  const [inputMessage, setInputMessage] = useState("");
  const flatListRef = useRef(null);

  const handleSendMessage = () => {
    if (inputMessage.trim() === "") return;
    const newMessage = {
      id: Date.now().toString(),
      content: inputMessage,
      timestamp: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      isSent: true,
      isRead: false,
    };
    setMessages([...messages, newMessage]);
    setInputMessage("");
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const renderMessage = ({ item }) => (
    <View
      style={[
        styles.messageBubble,
        item.isSent ? styles.sent : styles.received,
      ]}
    >
      <Text style={styles.messageText}>{item.content}</Text>
      <Text style={styles.timestamp}>{item.timestamp}</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.status}>
            {isOnline ? "Đang hoạt động" : "Không hoạt động"}
          </Text>
        </View>
        <TouchableOpacity>
          <Feather name="more-vertical" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.chatContainer}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
      />

      {/* Input */}
      <View style={styles.inputContainer}>
        <TouchableOpacity>
          <Feather name="paperclip" size={22} color={AppColors.primary} />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Nhập tin nhắn..."
          placeholderTextColor="#6D8B74"
          value={inputMessage}
          onChangeText={setInputMessage}
        />

        <TouchableOpacity>
          <FontAwesome name="smile-o" size={22} color={AppColors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSendMessage}
          disabled={inputMessage.trim() === ""}
        >
          <Feather
            name="send"
            size={22}
            color={
              inputMessage.trim() === ""
                ? "#ccc"
                : AppColors.primary || "#5F8F3C"
            }
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  header: {
    backgroundColor: "#5F8F3C",
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 12,
    justifyContent: "space-between",
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  status: {
    color: "#B2F781",
    fontSize: 12,
  },
  chatContainer: {
    padding: 12,
  },
  messageBubble: {
    maxWidth: "75%",
    borderRadius: 12,
    padding: 10,
    marginVertical: 6,
  },
  sent: {
    backgroundColor: "#E3FCE3",
    alignSelf: "flex-end",
  },
  received: {
    backgroundColor: "#F0F0F0",
    alignSelf: "flex-start",
  },
  messageText: {
    fontSize: 15,
    color: "#222",
  },
  timestamp: {
    fontSize: 10,
    color: "#777",
    alignSelf: "flex-end",
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#E0E0E0",
    padding: 10,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#F2F2F2",
    borderRadius: 20,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#222",
  },
});
