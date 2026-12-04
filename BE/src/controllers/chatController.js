const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const User = require("../models/User");
const { generateConversationKey, encryptAESKeyWithRSA, encryptWithServerKey } = require("../utils/crypto");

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

    const conversationsWithUnread = conversations.map((conv) => ({
      _id: conv._id,
      type: conv.type,
      name: conv.name,
      avatar: conv.avatar,
      participants: conv.participants,
      lastMessage: conv.lastMessage,
      unreadCount: conv.unreadCount.get(userId.toString()) || 0,
      courtId: conv.courtId,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
    }));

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
        return res.json({
          success: true,
          conversation: {
            _id: existingConv._id,
            type: existingConv.type,
            name: existingConv.name,
            avatar: existingConv.avatar,
            participants: existingConv.participants,
            courtId: existingConv.courtId,
            createdAt: existingConv.createdAt,
            updatedAt: existingConv.updatedAt,
          },
          existed: true,
        });
      }
    }

    const conversation = new Conversation({
      type,
      participants: allParticipants,
      name,
      avatar,
      courtId,
    });

    try {
      const conversationKey = generateConversationKey();
      const participants = await User.find({
        _id: { $in: allParticipants }
      }).select('_id publicKey');

      for (const participant of participants) {
        if (participant.publicKey) {
          try {
            const encryptedKey = encryptAESKeyWithRSA(conversationKey, participant.publicKey);
            conversation.encryptedConversationKeys.set(participant._id.toString(), encryptedKey);
          } catch (error) {
            console.error(`Failed to encrypt conversation key for user ${participant._id}:`, error);
          }
        }
      }

      conversation.serverEncryptedConversationKey = encryptWithServerKey(conversationKey);
      conversation.conversationKeyVersion = 1;
    } catch (error) {
      console.error("Failed to generate conversation keys:", error);
    }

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

    const userEncryptedKey = conversation.encryptedConversationKeys?.get(userId.toString());
    
    if (userEncryptedKey) {
      return res.json({
        success: true,
        encryptedConversationKey: userEncryptedKey,
        encryptionFormat: "conversation_key",
        version: conversation.conversationKeyVersion || 1,
      });
    }

    // Fallback: return other participants' public keys (legacy)
    const otherParticipantIds = conversation.participants.filter(
      (id) => id.toString() !== userId.toString()
    );

    const otherParticipants = await User.find({
      _id: { $in: otherParticipantIds },
    }).select("_id username email publicKey");

    const participantKeys = otherParticipants.map((user) => ({
      userId: user._id,
      username: user.username,
      email: user.email,
      publicKey: user.publicKey,
    }));

    res.json({
      success: true,
      participantKeys,
      encryptionFormat: "legacy",
    });
  } catch (error) {
    console.error("Get conversation key error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch conversation keys",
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

exports.resetConversationKeys = async (req, res) => {
  try {
    const result = await Conversation.updateMany(
      {},
      {
        $unset: {
          encryptedConversationKeys: "",
          serverEncryptedConversationKey: "",
          conversationKeyVersion: ""
        }
      }
    );

    res.json({
      success: true,
      modifiedCount: result.modifiedCount,
      message: "Conversation keys reset successfully. Keys will be regenerated when you send your next message.",
    });
  } catch (error) {
    console.error("Reset conversation keys error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reset conversation keys",
    });
  }
};

