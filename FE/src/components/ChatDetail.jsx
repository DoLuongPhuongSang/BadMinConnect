import React, { useState, useRef, useEffect, useCallback } from "react";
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
  ActivityIndicator,
} from "react-native";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppColors, AppSizes, AppFonts } from "../constants/theme.js";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useMessages, useTypingIndicator } from "../hooks/useChat";
import AsyncStorage from "@react-native-async-storage/async-storage";
import socketService from "../services/socketService";
import { useSelector } from "react-redux";
import { getTheme } from "../constants/theme";

export default function ChatDetail({
  chatId: propChatId,
  name: propName,
  isOnline: initialIsOnline,
  onBack: propOnBack,
  route,
}) {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
  const navigation = useNavigation();

  // Handle both Screen usage (with route params) and Component usage (with direct props)
  const chatId = propChatId || route?.params?.conversationId;
  const name = propName || route?.params?.receiverName || route?.params?.groupName;
  const onBack = propOnBack || (() => navigation.goBack());
  const isGroupChat = route?.params?.isGroupChat || route?.params?.memberCount !== undefined;
  const memberCount = route?.params?.memberCount || 0;

  const [inputMessage, setInputMessage] = useState("");
  const [currentUserId, setCurrentUserId] = useState(null);
  const [otherUserId, setOtherUserId] = useState(null);
  const [isOnline, setIsOnline] = useState(initialIsOnline || false);
  const flatListRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const { messages, loading, sendMessage, markAsRead } = useMessages(chatId);
  const { typingUsers, startTyping, stopTyping } = useTypingIndicator(chatId);

  // Debug: Log chatId to check if it's valid
  useEffect(() => {
    console.log('ChatDetail chatId:', chatId);
    console.log('ChatDetail route params:', route?.params);
    if (!chatId) {
      console.warn('ChatDetail: chatId is undefined or null!');
    }
  }, [chatId]);

  // Refetch userId whenever screen is focused (handles login/logout)
  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem("userId").then(setCurrentUserId);
    }, [])
  );

  // Get other user's ID from first message
  useEffect(() => {
    if (messages.length > 0 && currentUserId) {
      const firstMessage = messages.find(
        (msg) => msg.sender._id !== currentUserId
      );
      if (firstMessage) {
        setOtherUserId(firstMessage.sender._id);
      }
    }
  }, [messages, currentUserId]);

  // Listen for online/offline events
  useEffect(() => {
    if (!otherUserId) return;

    const handleUserOnline = ({ userId }) => {
      if (userId === otherUserId) {
        setIsOnline(true);
        console.log(`User ${userId} came online`);
      }
    };

    const handleUserOffline = ({ userId }) => {
      if (userId === otherUserId) {
        setIsOnline(false);
        console.log(`User ${userId} went offline`);
      }
    };

    socketService.on("user_online", handleUserOnline);
    socketService.on("user_offline", handleUserOffline);

    return () => {
      socketService.off("user_online", handleUserOnline);
      socketService.off("user_offline", handleUserOffline);
    };
  }, [otherUserId]);

  useEffect(() => {
    if (messages.length > 0 && currentUserId) {
      const unreadMessages = messages
        .filter((msg) => msg.sender._id !== currentUserId)
        .filter((msg) => !msg.readBy?.some((r) => r.user === currentUserId))
        .map((msg) => msg._id);

      if (unreadMessages.length > 0) {
        markAsRead(unreadMessages);
      }
    }
  }, [messages, currentUserId, markAsRead]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: true }),
        100
      );
    }
  }, [messages.length]);

  const handleTextChange = useCallback(
    (text) => {
      setInputMessage(text);
      if (text.length > 0) {
        startTyping();
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
          stopTyping();
        }, 2000);
      } else {
        stopTyping();
      }
    },
    [startTyping, stopTyping]
  );

  const handleSendMessage = useCallback(() => {
    if (inputMessage.trim() === "") return;
    sendMessage(inputMessage.trim());
    setInputMessage("");
    stopTyping();
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, [inputMessage, sendMessage, stopTyping]);

  const getMessageTime = (date) => {
    return new Date(date).toLocaleTimeString("vi-VN", {
      hour: "2-digit",

      minute: "2-digit",
    });
  };

  const renderMessage = ({ item }) => {
    const isSent = item.sender._id === currentUserId;
    const isRead = item.readBy?.length > 1;

    if (item.type === "court_share") {
      return (
        <View
          style={[
            styles.messageBubble,
            isSent
              ? { backgroundColor: darkMode ? "#1F2937" : AppColors.chatBubbleSent }
              : { backgroundColor: darkMode ? "#111827" : AppColors.chatBubbleReceived },
            styles.courtShareBubble,
          ]}
        >
          <Image
            source={
              item.courtInfo?.courtImage
                ? { uri: item.courtInfo.courtImage }
                : require("../images/img-1.png")
            }
            style={styles.courtImage}
          />

          <View style={styles.courtInfo}>
            <View style={styles.courtHeader}>
              <Ionicons name="location" size={16} color={AppColors.primary} />
              <Text style={styles.courtName} numberOfLines={1}>
                {item.courtInfo?.courtName || "Court"}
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

    return (
      <View style={styles.messageContainer}>
        {!isSent && isGroupChat && (
          <Text style={styles.senderName}>
            {item.sender?.username || item.sender?.fullName || 'User'}
          </Text>
        )}
        <View
          style={[styles.messageBubble, isSent ? styles.sent : styles.received]}
        >
          <Text
            style={[
              styles.messageText,
              { color: theme.textPrimary },
            ]}
            >
              {item.content}
          </Text>
          <View style={styles.messageFooter}>
            <Text style={[styles.timestamp, { color: theme.textSecondary }]}>{getMessageTime(item.createdAt)}</Text>
            {isSent && (
              <Ionicons
                name={isRead ? "checkmark-done" : "checkmark"}
                size={14}
                color={isRead ? AppColors.info : AppColors.gray500}
                style={{ marginLeft: 4 }}
              />
            )}
          </View>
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
      {isGroupChat ? (
        <LinearGradient
          colors={['#C9FF94', '#7CB342', '#2D6A4F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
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
            <Text style={styles.memberCountText}>
              {memberCount} thành viên
            </Text>
          </View>

          <TouchableOpacity
            style={styles.moreButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={() => {
              if (route?.params?.group) {
                navigation.navigate('GroupMembersScreen', { group: route.params.group });
              }
            }}
          >
            <Ionicons name="people" size={22} color={AppColors.white} />
          </TouchableOpacity>
        </LinearGradient>
      ) : (
        <LinearGradient
          colors={['#C9FF94', '#7CB342', '#2D6A4F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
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
        </LinearGradient>
      )}

      {/* Messages */}
      {!chatId ? (
        <View style={styles.loadingContainer}>
          <Ionicons name="chatbubbles-outline" size={64} color={AppColors.gray400} />
          <Text style={styles.errorText}>Không tìm thấy cuộc trò chuyện</Text>
          <Text style={styles.errorSubtext}>Vui lòng quay lại và thử lại</Text>
        </View>
      ) : loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.primary} />
          <Text style={styles.loadingText}>Đang tải tin nhắn...</Text>
        </View>
      ) : (
        <>
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.chatContainer}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
          />
          {typingUsers.length > 0 && (
            <View style={styles.typingIndicator}>
              <Text style={styles.typingText}>đang nhập...</Text>
            </View>
          )}
        </>
      )}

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
          onChangeText={handleTextChange}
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: AppSizes.md,
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  errorText: {
    marginTop: AppSizes.md,
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    textAlign: "center",
  },
  errorSubtext: {
    marginTop: AppSizes.sm,
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
    textAlign: "center",
  },

  typingIndicator: {
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.xs,
  },

  typingText: {
    fontSize: AppFonts.sm,
    color: AppColors.gray600,
    fontStyle: "italic",
  },

  // Group chat specific styles
  messageContainer: {
    marginVertical: AppSizes.xs,
  },
  senderName: {
    fontSize: AppFonts.xs,
    color: AppColors.textSecondary,
    marginBottom: 4,
    marginLeft: AppSizes.sm,
  },
  memberCountText: {
    color: AppColors.secondaryLight,
    fontSize: AppFonts.sm,
  },
});
