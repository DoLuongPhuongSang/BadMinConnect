const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const User = require("../models/User");
const {
  generateConversationKey,
  encryptConversationKey,
  generateUserKey,
} = require("../utils/crypto");

exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.userId;
    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate("participants", "username email")
      .populate({
        path: "lastMessage",
        populate: {
          path: "sender",
          select: "username email",
        },
      })
      .sort({ updatedAt: -1 });

    const conversationsWithUnread = conversations.map((conv) => {
      const convObj = {
        _id: conv._id,
        type: conv.type,
        name: conv.name,
        avatar: conv.avatar,
        participants: conv.participants,
        lastMessage: conv.lastMessage,
        unreadCount: conv.unreadCount.get(userId.toString()) || 0,
        courtId: conv.courtId,
        e2eeEnabled: conv.e2eeEnabled,
        createdAt: conv.createdAt,
        updatedAt: conv.updatedAt,
      };

      // Include encrypted key for this user if E2EE is enabled
      if (conv.e2eeEnabled && conv.encryptedKeys) {
        convObj.encryptedKey = conv.encryptedKeys.get(userId.toString());
      }

      return convObj;
    });

    res.json({
      success: true,
      conversations: conversationsWithUnread,
    });
  } catch (error) {
    console.error("Get conversations error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch conversations",
    });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { limit = 50, before } = req.query;
    const userId = req.user.userId;
    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    if (!conversation.participants.includes(userId)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const query = { conversationId };

    if (before) {
      query.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(query)
      .populate("sender", "username email")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      messages: messages.reverse(),
      // Include encrypted conversation key for this user
      encryptedKey: conversation.e2eeEnabled
        ? conversation.encryptedKeys.get(userId.toString())
        : null,
    });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
};

exports.createConversation = async (req, res) => {
  try {
    const { type, participantIds, name, avatar, courtId } = req.body;
    const userId = req.user.userId;

    if (!participantIds || participantIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Participants required",
      });
    }

    const allParticipants = [...new Set([userId, ...participantIds])];

    if (type === "personal" && allParticipants.length !== 2) {
      return res.status(400).json({
        success: false,
        message: "Personal chat must have exactly 2 participants",
      });
    }

    if (type === "personal") {
      const existingConv = await Conversation.findOne({
        type: "personal",
        participants: { $all: allParticipants, $size: 2 },
      });

      if (existingConv) {
        // Return existing conversation with encrypted key for this user
        const response = {
          success: true,
          conversation: {
            _id: existingConv._id,
            type: existingConv.type,
            name: existingConv.name,
            avatar: existingConv.avatar,
            participants: existingConv.participants,
            courtId: existingConv.courtId,
            e2eeEnabled: existingConv.e2eeEnabled,
            createdAt: existingConv.createdAt,
            updatedAt: existingConv.updatedAt,
          },
          existed: true,
        };

        if (existingConv.e2eeEnabled && existingConv.encryptedKeys) {
          response.conversation.encryptedKey = existingConv.encryptedKeys.get(
            userId.toString()
          );
        }

        return res.json(response);
      }
    }

    // E2EE: Fetch userKeys from database for all participants
    const User = require("../models/User");
    const users = await User.find({
      _id: { $in: allParticipants }
    }).select("+userKey");

    // Build userKeys map
    const userKeys = {};
    for (const user of users) {
      if (user.userKey) {
        userKeys[user._id.toString()] = user.userKey;
      }
    }

    // Generate conversation encryption key
    const conversationKey = generateConversationKey();

    // Encrypt conversation key for each participant with their user key
    const encryptedKeys = new Map();

    for (const participantId of allParticipants) {
      const participantIdStr = participantId.toString();
      const userKey = userKeys[participantIdStr];

      if (!userKey) {
        console.warn(`⚠️ E2EE: Missing encryption key for participant ${participantIdStr}`);
        // Continue without E2EE for this user (graceful degradation)
        continue;
      }

      // Encrypt conversation key with participant's user key
      const encryptedKey = encryptConversationKey(conversationKey, userKey);
      encryptedKeys.set(participantIdStr, encryptedKey);
    }

    // Enable E2EE only if we have keys for all participants
    const e2eeEnabled = encryptedKeys.size === allParticipants.length;

    const conversation = new Conversation({
      type,
      participants: allParticipants,
      name,
      avatar,
      courtId,
      e2eeEnabled,
      encryptedKeys: encryptedKeys,
    });

    await conversation.save();
    await conversation.populate("participants", "username email");

    res.status(201).json({
      success: true,
      conversation: {
        _id: conversation._id,
        type: conversation.type,
        name: conversation.name,
        avatar: conversation.avatar,
        participants: conversation.participants,
        courtId: conversation.courtId,
        e2eeEnabled: conversation.e2eeEnabled,
        encryptedKey: encryptedKeys.get(userId.toString()),
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
      },
      existed: false,
    });
  } catch (error) {
    console.error("Create conversation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create conversation",
    });
  }
};

exports.searchUsers = async (req, res) => {
  try {
    const { query } = req.query;
    const userId = req.user.userId;

    if (!query || query.length < 2) {
      return res.json({
        success: true,
        users: [],
      });
    }

    const users = await User.find({
      _id: { $ne: userId },
      $or: [
        { username: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
      ],
    })
      .select("username email")
      .limit(20);

    res.json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Search users error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to search users",
    });
  }
};

// Get encrypted conversation key for current user
exports.getConversationKey = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.userId;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    if (!conversation.participants.includes(userId)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    if (!conversation.e2eeEnabled) {
      return res.json({
        success: true,
        e2eeEnabled: false,
        encryptedKey: null,
      });
    }

    const encryptedKey = conversation.encryptedKeys.get(userId.toString());

    if (!encryptedKey) {
      return res.status(404).json({
        success: false,
        message: "Encryption key not found for this user",
      });
    }

    res.json({
      success: true,
      e2eeEnabled: true,
      encryptedKey,
    });
  } catch (error) {
    console.error("Get conversation key error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get conversation key",
    });
  }
};
