import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppColors, AppSizes, AppFonts } from '../constants/theme';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useMessages, useTypingIndicator } from '../hooks/useChat';
import { useTranslation } from 'react-i18next';

export default function GroupChatScreen() {
  const { t } = useTranslation();
  const route = useRoute();
  const navigation = useNavigation();
  const { group } = route.params || {};
  const conversationId = group?.conversationId;

  const [inputMessage, setInputMessage] = useState('');
  const flatListRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Use unified conversation system
  const { messages, loading, sendMessage, markAsRead } = useMessages(conversationId);
  const { typingUsers, startTyping, stopTyping } = useTypingIndicator(conversationId);

  // Get current user ID from messages hook (first message sender check)
  const currentUserId = messages.length > 0 ? messages[0].sender?._id || messages[0].sender : null;

  // Mark messages as read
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

  // Auto-scroll to bottom
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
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
    if (inputMessage.trim() === '') return;
    sendMessage(inputMessage.trim());
    setInputMessage('');
    stopTyping();
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, [inputMessage, sendMessage, stopTyping]);

  const getMessageTime = (date) => {
    return new Date(date).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderMessage = ({ item }) => {
    const isSent = item.sender._id === currentUserId || item.sender === currentUserId;
    const isRead = item.readBy?.length > 1;

    if (item.type === 'court_share') {
      return (
        <View
          style={[
            styles.messageBubble,
            isSent ? styles.sent : styles.received,
            styles.courtShareBubble,
          ]}
        >
          <View style={styles.courtInfo}>
            <View style={styles.courtHeader}>
              <Ionicons name="location" size={16} color={AppColors.primary} />
              <Text style={styles.courtName} numberOfLines={1}>
                {item.courtInfo?.courtName || 'Court'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.bookButton}
              onPress={() => navigation.navigate('Payment')}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="calendar-check" size={18} color={AppColors.white} />
              <Text style={styles.bookButtonText}>{t("groupChat.bookCourt")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.messageContainer}>
        {!isSent && (
          <Text style={styles.senderName}>{item.sender.username || item.sender.fullName || 'User'}</Text>
        )}
        <View style={[styles.messageBubble, isSent ? styles.sent : styles.received]}>
          <Text style={styles.messageText}>{item.content}</Text>
          <View style={styles.messageFooter}>
            <Text style={styles.timestamp}>{getMessageTime(item.createdAt)}</Text>
            {isSent && (
              <Ionicons
                name={isRead ? 'checkmark-done' : 'checkmark'}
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

  if (!group || !conversationId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{t("groupChat.error.noConversation")}</Text>
          <Text style={styles.errorSubtext}>{t("groupChat.error.noConversationSubtext")}</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backLink}>{t("groupChat.error.back")}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {/* Header */}
        <LinearGradient
          colors={['#C9FF94', '#7CB342', '#2D6A4F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButtonHeader}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color={AppColors.white} />
          </TouchableOpacity>

          <View style={styles.headerInfo}>
            <Text style={styles.name} numberOfLines={1}>
              {group.name}
            </Text>
            <Text style={styles.memberCount}>
              {group.memberCount || 0} {t("groupChat.memberCount")}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.moreButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={() => navigation.navigate('GroupMembersScreen', { group })}
          >
            <Ionicons name="people" size={22} color={AppColors.white} />
          </TouchableOpacity>
        </LinearGradient>

        {/* Messages */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={AppColors.secondary} />
            <Text style={styles.loadingText}>{t("groupChat.loading")}</Text>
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
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Ionicons name="chatbubbles-outline" size={64} color={AppColors.gray400} />
                  <Text style={styles.emptyText}>{t("groupChat.empty.title")}</Text>
                  <Text style={styles.emptySubtext}>{t("groupChat.empty.subtitle")}</Text>
                </View>
              }
            />
            {typingUsers.length > 0 && (
              <View style={styles.typingIndicator}>
                <Text style={styles.typingText}>{t("groupChat.typing")}</Text>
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
            <Feather name="paperclip" size={22} color={AppColors.secondary} />
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder={t("groupChat.input.placeholder")}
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
            <Feather name="smile" size={22} color={AppColors.secondary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSendMessage}
            disabled={inputMessage.trim() === ''}
            style={[
              styles.sendButton,
              inputMessage.trim() === '' && styles.sendButtonDisabled,
            ]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Feather name="send" size={20} color={AppColors.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    shadowColor: '#0D532B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  backButtonHeader: {
    marginRight: AppSizes.md,
    padding: AppSizes.xs,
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
  memberCount: {
    color: AppColors.secondaryLight,
    fontSize: AppFonts.sm,
  },
  moreButton: {
    marginLeft: AppSizes.sm,
    padding: AppSizes.xs,
  },
  chatContainer: {
    padding: AppSizes.md,
    paddingBottom: AppSizes.xl,
  },
  messageContainer: {
    marginVertical: AppSizes.xs,
  },
  senderName: {
    fontSize: AppFonts.xs,
    color: AppColors.textSecondary,
    marginBottom: 4,
    marginLeft: AppSizes.sm,
  },
  messageBubble: {
    maxWidth: '75%',
    borderRadius: AppSizes.radiusMd,
    padding: AppSizes.md,
  },
  sent: {
    backgroundColor: AppColors.chatBubbleSent,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  received: {
    backgroundColor: AppColors.chatBubbleReceived,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    lineHeight: 20,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timestamp: {
    fontSize: AppFonts.xs,
    color: AppColors.gray600,
  },
  courtShareBubble: {
    width: 250,
    maxWidth: '85%',
    padding: 0,
    overflow: 'hidden',
  },
  courtInfo: {
    padding: AppSizes.md,
  },
  courtHeader: {
    flexDirection: 'row',
    alignItems: 'center',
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
    backgroundColor: AppColors.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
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
    backgroundColor: AppColors.secondary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: AppColors.gray400,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: AppSizes.md,
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: AppSizes.xl,
  },
  emptyText: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginTop: AppSizes.lg,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginTop: AppSizes.sm,
    textAlign: 'center',
  },
  typingIndicator: {
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.xs,
  },
  typingText: {
    fontSize: AppFonts.sm,
    color: AppColors.gray600,
    fontStyle: 'italic',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: AppSizes.xl,
  },
  errorText: {
    fontSize: AppFonts.lg,
    color: AppColors.error,
    fontWeight: AppFonts.semiBold,
    textAlign: 'center',
    marginBottom: AppSizes.sm,
  },
  errorSubtext: {
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
    textAlign: 'center',
    marginBottom: AppSizes.lg,
  },
  backButton: {
    marginTop: AppSizes.md,
  },
  backLink: {
    fontSize: AppFonts.md,
    color: AppColors.secondary,
    fontWeight: AppFonts.semiBold,
  },
});
