import React, { useState, useRef } from "react";
import {
  View,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { AppColors, AppSizes, AppFonts } from "../constants/theme.js";
import { useNavigation } from "@react-navigation/native";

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
  {
    id: "5",
    content: "Chúng ta gặp nhau ở sân cầu gần công viên nhé!",
    timestamp: "09:45",
    isSent: false,
    isRead: true,
  },
  {
    id: "6",
    type: "court_share", // Special message type
    courtName: "Sân Cầu Lông Thành Công",
    courtImage: require("../images/img-1.png"),
    timestamp: "09:50",
    isSent: false,
    isRead: true,
  },
];

export default function ChatDetail({ name, isOnline, onBack }) {
  const navigation = useNavigation();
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

  const renderMessage = ({ item }) => {
    // Court Share Message (Special)
    if (item.type === "court_share") {
      return (
        <View
          style={[
            styles.messageBubble,
            item.isSent ? styles.sent : styles.received,
            styles.courtShareBubble,
          ]}
        >
          <Image source={item.courtImage} style={styles.courtImage} />

          <View style={styles.courtInfo}>
            <View style={styles.courtHeader}>
              <Ionicons name="location" size={16} color={AppColors.primary} />
              <Text style={styles.courtName} numberOfLines={1}>
                {item.courtName}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.bookButton}
              onPress={() => navigation.navigate("Payment")}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons
                name="calendar-check"
                size={18}
                color={AppColors.white}
              />
              <Text style={styles.bookButtonText}>Đặt sân ngay</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    // Regular Text Message
    return (
      <View
        style={[
          styles.messageBubble,
          item.isSent ? styles.sent : styles.received,
        ]}
      >
        <Text style={styles.messageText}>{item.content}</Text>
        <View style={styles.messageFooter}>
          <Text style={styles.timestamp}>{item.timestamp}</Text>
          {item.isSent && (
            <Ionicons
              name={item.isRead ? "checkmark-done" : "checkmark"}
              size={14}
              color={item.isRead ? AppColors.info : AppColors.gray500}
              style={{ marginLeft: 4 }}
            />
          )}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={AppColors.white} />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: isOnline
                    ? AppColors.success
                    : AppColors.gray400,
                },
              ]}
            />
            <Text style={styles.status}>
              {isOnline ? "Đang hoạt động" : "Không hoạt động"}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.moreButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="more-vertical" size={22} color={AppColors.white} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.chatContainer}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
      />

      {/* Input */}
      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={styles.iconButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="paperclip" size={22} color={AppColors.primary} />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Nhập tin nhắn..."
          placeholderTextColor={AppColors.gray500}
          value={inputMessage}
          onChangeText={setInputMessage}
          multiline
          maxLength={500}
        />

        <TouchableOpacity
          style={styles.iconButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="smile" size={22} color={AppColors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSendMessage}
          disabled={inputMessage.trim() === ""}
          style={[
            styles.sendButton,
            inputMessage.trim() === "" && styles.sendButtonDisabled,
          ]}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="send" size={20} color={AppColors.white} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },

  // Header
  header: {
    backgroundColor: AppColors.primary,
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: AppSizes.lg,
    paddingBottom: AppSizes.md,
  },
  backButton: {
    marginRight: AppSizes.md,
  },
  headerInfo: {
    flex: 1,
  },
  name: {
    color: AppColors.white,
    fontSize: AppFonts.xl,
    fontWeight: AppFonts.bold,
    marginBottom: 2,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  status: {
    color: AppColors.secondaryLight,
    fontSize: AppFonts.xs,
  },
  moreButton: {
    marginLeft: AppSizes.sm,
  },

  // Messages
  chatContainer: {
    padding: AppSizes.md,
    paddingBottom: AppSizes.xl,
  },
  messageBubble: {
    maxWidth: "75%",
    borderRadius: AppSizes.radiusMd,
    padding: AppSizes.md,
    marginVertical: AppSizes.xs,
  },
  sent: {
    backgroundColor: AppColors.chatBubbleSent,
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  received: {
    backgroundColor: AppColors.chatBubbleReceived,
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    lineHeight: 20,
  },
  messageFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  timestamp: {
    fontSize: AppFonts.xs,
    color: AppColors.gray600,
  },

  // Court Share Message
  courtShareBubble: {
    width: 250,
    maxWidth: "85%",
    padding: 0,
    overflow: "hidden",
  },
  courtImage: {
    width: "100%",
    height: 160,
    resizeMode: "cover",
  },
  courtInfo: {
    padding: AppSizes.md,
  },
  courtHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: AppSizes.sm,
  },
  courtName: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginLeft: 6,
    flex: 1,
  },
  bookButton: {
    backgroundColor: AppColors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: AppSizes.sm,
    paddingHorizontal: AppSizes.lg,
    borderRadius: AppSizes.radiusMd,
    gap: 6,
  },
  bookButtonText: {
    color: AppColors.white,
    fontWeight: AppFonts.semiBold,
    fontSize: AppFonts.md,
  },

  // Input
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderTopWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: AppSizes.md,
    paddingVertical: AppSizes.sm,
    backgroundColor: AppColors.white,
    gap: AppSizes.sm,
  },
  iconButton: {
    padding: 6,
  },
  input: {
    flex: 1,
    backgroundColor: AppColors.gray100,
    borderRadius: AppSizes.radiusXl,
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.sm,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: AppColors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: AppColors.gray400,
  },
});
