const GroupMessage = require("../models/GroupMessage");
const GroupMember = require("../models/GroupMember");

// Get group messages with pagination
const getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { limit = 50, before } = req.query;

    // Check if user is a member of the group
    const membership = await GroupMember.findOne({
      group: groupId,
      user: req.user.id,
      status: "joined",
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Bạn không phải thành viên của nhóm này",
      });
    }

    // Build query
    const query = { groupId };
    if (before) {
      query.createdAt = { $lt: new Date(before) };
    }

    // Fetch messages
    const messages = await GroupMessage.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate("sender", "username email")
      .lean();

    // Reverse to get chronological order
    messages.reverse();

    res.json({
      success: true,
      data: messages,
      hasMore: messages.length === parseInt(limit),
    });
  } catch (error) {
    console.error("Get group messages error:", error);
    res.status(500).json({
      success: false,
      message: "Không thể tải tin nhắn nhóm",
      error: error.message,
    });
  }
};

module.exports = {
  getGroupMessages,
};
