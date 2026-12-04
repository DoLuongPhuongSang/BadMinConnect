import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppColors, AppSizes, AppFonts } from "../constants/theme";
import { useTranslation } from "react-i18next";

const CommentItem = ({ comment, onLike, onReply }) => {
  const { t } = useTranslation();
  const [showReplies, setShowReplies] = useState(false);

  return (
    <View style={styles.commentItem}>
      <View style={styles.commentHeader}>
        <View style={styles.userInfo}>
          <Text style={styles.username}>{comment.username}</Text>
          <Text style={styles.timestamp}>{comment.timestamp}</Text>
        </View>
      </View>

      <Text style={styles.commentText}>{comment.text}</Text>

      <View style={styles.commentActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onLike(comment.id)}
        >
          <Ionicons
            name={comment.isLiked ? "heart" : "heart-outline"}
            size={16}
            color={comment.isLiked ? AppColors.error : AppColors.textSecondary}
          />
          <Text
            style={[
              styles.actionText,
              comment.isLiked && { color: AppColors.error },
            ]}
          >
            {comment.likes} {t("social.like") || "Thích"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onReply(comment.id)}
        >
          <Ionicons
            name="chatbubble-outline"
            size={16}
            color={AppColors.textSecondary}
          />
          <Text style={styles.actionText}>
            {t("social.reply") || "Trả lời"}
          </Text>
        </TouchableOpacity>

        {comment.replies && comment.replies.length > 0 && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowReplies(!showReplies)}
          >
            <Ionicons
              name={showReplies ? "chevron-up" : "chevron-down"}
              size={16}
              color={AppColors.textSecondary}
            />
            <Text style={styles.actionText}>
              {comment.replies.length} {t("social.replies") || "phản hồi"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {showReplies && comment.replies && (
        <View style={styles.repliesContainer}>
          {comment.replies.map((reply) => (
            <View key={reply.id} style={styles.replyItem}>
              <View style={styles.replyHeader}>
                <Text style={styles.replyUsername}>{reply.username}</Text>
                <Text style={styles.replyTimestamp}>{reply.timestamp}</Text>
              </View>
              <Text style={styles.replyText}>{reply.text}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const SocialActions = ({
  likes = 0,
  comments = 0,
  shares = 0,
  isLiked = false,
  isBookmarked = false,
  onLike,
  onComment,
  onShare,
  onBookmark,
  showComments = false,
  commentsData = [],
  onAddComment,
  onLikeComment,
  onReplyComment,
}) => {
  const { t } = useTranslation();
  const [commentText, setCommentText] = useState("");
  const [showCommentInput, setShowCommentInput] = useState(false);

  const handleAddComment = () => {
    if (commentText.trim()) {
      onAddComment(commentText.trim());
      setCommentText("");
      setShowCommentInput(false);
    }
  };

  const handleLike = () => {
    onLike(!isLiked);
  };

  const handleComment = () => {
    setShowCommentInput(!showCommentInput);
  };

  const handleShare = () => {
    // Share options
    Alert.alert(
      t("social.share.title") || "Chia sẻ",
      t("social.share.message") || "Chọn cách chia sẻ",
      [
        {
          text: t("social.share.copyLink") || "Sao chép liên kết",
          onPress: () => onShare("copy"),
        },
        {
          text: t("social.share.shareApp") || "Chia sẻ qua app",
          onPress: () => onShare("app"),
        },
        {
          text: t("common.cancel") || "Hủy",
          style: "cancel",
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      {/* Action Buttons */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
          <Ionicons
            name={isLiked ? "heart" : "heart-outline"}
            size={24}
            color={isLiked ? AppColors.error : AppColors.textSecondary}
          />
          <Text
            style={[styles.actionCount, isLiked && { color: AppColors.error }]}
          >
            {likes}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleComment}>
          <Ionicons
            name="chatbubble-outline"
            size={24}
            color={AppColors.textSecondary}
          />
          <Text style={styles.actionCount}>{comments}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
          <Ionicons
            name="share-outline"
            size={24}
            color={AppColors.textSecondary}
          />
          <Text style={styles.actionCount}>{shares}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onBookmark(!isBookmarked)}
        >
          <Ionicons
            name={isBookmarked ? "bookmark" : "bookmark-outline"}
            size={24}
            color={isBookmarked ? AppColors.secondary : AppColors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {/* Comment Input */}
      {showCommentInput && (
        <View style={styles.commentInputContainer}>
          <TextInput
            style={styles.commentInput}
            placeholder={t("social.comment.placeholder") || "Viết bình luận..."}
            value={commentText}
            onChangeText={setCommentText}
            multiline
            maxLength={500}
          />
          <View style={styles.commentButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setCommentText("");
                setShowCommentInput(false);
              }}
            >
              <Text style={styles.cancelText}>
                {t("common.cancel") || "Hủy"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.postButton}
              onPress={handleAddComment}
            >
              <Text style={styles.postText}>
                {t("social.comment.post") || "Đăng"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Comments List */}
      {showComments && commentsData.length > 0 && (
        <View style={styles.commentsContainer}>
          <Text style={styles.commentsHeader}>
            {t("social.comments") || "Bình luận"} ({commentsData.length})
          </Text>
          <FlatList
            data={commentsData}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <CommentItem
                comment={item}
                onLike={onLikeComment}
                onReply={onReplyComment}
              />
            )}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppColors.white,
    borderTopWidth: 1,
    borderTopColor: AppColors.gray200,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: AppSizes.md,
    paddingHorizontal: AppSizes.lg,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: AppSizes.sm,
  },
  actionCount: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginLeft: AppSizes.xs,
    fontWeight: AppFonts.medium,
  },
  commentInputContainer: {
    padding: AppSizes.md,
    borderTopWidth: 1,
    borderTopColor: AppColors.gray200,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: AppColors.gray300,
    borderRadius: AppSizes.radiusMd,
    padding: AppSizes.sm,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    minHeight: 60,
    textAlignVertical: "top",
  },
  commentButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: AppSizes.sm,
    gap: AppSizes.md,
  },
  cancelButton: {
    paddingVertical: AppSizes.xs,
    paddingHorizontal: AppSizes.md,
  },
  cancelText: {
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  postButton: {
    backgroundColor: AppColors.secondary,
    paddingVertical: AppSizes.xs,
    paddingHorizontal: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
  },
  postText: {
    fontSize: AppFonts.md,
    color: AppColors.white,
    fontWeight: AppFonts.semiBold,
  },
  commentsContainer: {
    maxHeight: 300,
    borderTopWidth: 1,
    borderTopColor: AppColors.gray200,
  },
  commentsHeader: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    padding: AppSizes.md,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray200,
  },
  commentItem: {
    padding: AppSizes.md,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray100,
  },
  commentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: AppSizes.xs,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
  },
  timestamp: {
    fontSize: AppFonts.xs,
    color: AppColors.textSecondary,
  },
  commentText: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    lineHeight: 20,
    marginBottom: AppSizes.sm,
  },
  commentActions: {
    flexDirection: "row",
    gap: AppSizes.lg,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: AppSizes.xs,
  },
  actionText: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginLeft: AppSizes.xs,
  },
  repliesContainer: {
    marginTop: AppSizes.sm,
    paddingLeft: AppSizes.lg,
    borderLeftWidth: 2,
    borderLeftColor: AppColors.gray200,
  },
  replyItem: {
    marginBottom: AppSizes.sm,
  },
  replyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: AppSizes.xs,
  },
  replyUsername: {
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.semiBold,
    color: AppColors.secondary,
  },
  replyTimestamp: {
    fontSize: AppFonts.xs,
    color: AppColors.textSecondary,
  },
  replyText: {
    fontSize: AppFonts.sm,
    color: AppColors.textPrimary,
    lineHeight: 18,
  },
});

export default SocialActions;
