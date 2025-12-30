const Group = require("../models/Group");
const GroupMember = require("../models/GroupMember");
const User = require("../models/User");
const Conversation = require("../models/Conversation");
const { uploadImage } = require("../config/cloudinary");

const groupController = {
  async getAllGroups(req, res) {
    try {
      const { search, level, sortBy = "members", page = 1, limit = 20 } = req.query;
      const userId = req.user.id;

      const query = {};

      if (search) {
        query.$text = { $search: search };
      }

      if (level && level !== "Tất cả") {
        query.level = level;
      }

      const sortOptions = {
        members: { memberCount: -1 },
        newest: { createdAt: -1 },
      };
      const sort = sortOptions[sortBy] || sortOptions.members;

      const skip = (page - 1) * parseInt(limit);

      const groups = await Group.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate("createdBy", "username fullName avatar")
        .lean();

      const groupIds = groups.map((g) => g._id);
      const memberships = await GroupMember.find({
        group: { $in: groupIds },
        user: userId,
      }).lean();

      const membershipMap = {};
      memberships.forEach((m) => {
        membershipMap[m.group.toString()] = {
          status: m.status,
          role: m.role,
        };
      });

      const admins = await GroupMember.find({
        group: { $in: groupIds },
        role: { $in: ["owner", "admin"] },
      })
        .populate("user", "username fullName")
        .lean();

      const adminMap = {};
      admins.forEach((a) => {
        const groupId = a.group.toString();
        if (!adminMap[groupId]) {
          adminMap[groupId] = [];
        }
        adminMap[groupId].push(a.user.fullName || a.user.username);
      });

      const groupsWithStatus = groups.map((group) => {
        const membership = membershipMap[group._id.toString()];
        return {
          ...group,
          status: membership?.status || "none",
          role: membership?.role || null,
          admins: adminMap[group._id.toString()] || [],
        };
      });

      const total = await Group.countDocuments(query);

      res.json({
        success: true,
        data: groupsWithStatus,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      });
    } catch (error) {
      console.error("Get all groups error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi lấy danh sách nhóm",
        error: error.message,
      });
    }
  },

  async getMyGroups(req, res) {
    try {
      const userId = req.user.id;

      const memberships = await GroupMember.find({
        user: userId,
        status: "joined",
      })
        .populate({
          path: "group",
          populate: {
            path: "createdBy",
            select: "username fullName avatar",
          },
        })
        .lean();

      const groups = memberships.map((m) => ({
        ...m.group,
        status: "joined",
        role: m.role,
        joinedAt: m.joinedAt,
      }));

      const groupIds = groups.map((g) => g._id);
      const admins = await GroupMember.find({
        group: { $in: groupIds },
        role: { $in: ["owner", "admin"] },
      })
        .populate("user", "username fullName")
        .lean();

      const adminMap = {};
      admins.forEach((a) => {
        const groupId = a.group.toString();
        if (!adminMap[groupId]) {
          adminMap[groupId] = [];
        }
        adminMap[groupId].push(a.user.fullName || a.user.username);
      });

      const groupsWithAdmins = groups.map((group) => ({
        ...group,
        admins: adminMap[group._id.toString()] || [],
      }));

      res.json({
        success: true,
        data: groupsWithAdmins,
      });
    } catch (error) {
      console.error("Get my groups error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi lấy nhóm của bạn",
        error: error.message,
      });
    }
  },

  async getPendingGroups(req, res) {
    try {
      const userId = req.user.id;

      const memberships = await GroupMember.find({
        user: userId,
        status: "pending",
      })
        .populate({
          path: "group",
          populate: {
            path: "createdBy",
            select: "username fullName avatar",
          },
        })
        .lean();

      const groups = memberships.map((m) => ({
        ...m.group,
        status: "pending",
      }));

      const groupIds = groups.map((g) => g._id);
      const admins = await GroupMember.find({
        group: { $in: groupIds },
        role: { $in: ["owner", "admin"] },
      })
        .populate("user", "username fullName")
        .lean();

      const adminMap = {};
      admins.forEach((a) => {
        const groupId = a.group.toString();
        if (!adminMap[groupId]) {
          adminMap[groupId] = [];
        }
        adminMap[groupId].push(a.user.fullName || a.user.username);
      });

      const groupsWithAdmins = groups.map((group) => ({
        ...group,
        admins: adminMap[group._id.toString()] || [],
      }));

      res.json({
        success: true,
        data: groupsWithAdmins,
      });
    } catch (error) {
      console.error("Get pending groups error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi lấy yêu cầu chờ duyệt",
        error: error.message,
      });
    }
  },

  async getGroupById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const group = await Group.findById(id)
        .populate("createdBy", "username fullName avatar")
        .lean();

      if (!group) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy nhóm",
        });
      }

      const membership = await GroupMember.findOne({
        group: id,
        user: userId,
      }).lean();

      const admins = await GroupMember.find({
        group: id,
        role: { $in: ["owner", "admin"] },
      })
        .populate("user", "username fullName")
        .lean();

      const adminList = admins.map((a) => a.user.fullName || a.user.username);

      res.json({
        success: true,
        data: {
          ...group,
          status: membership ? membership.status : "none",
          role: membership ? membership.role : null,
          admins: adminList,
        },
      });
    } catch (error) {
      console.error("Get group by ID error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi lấy thông tin nhóm",
        error: error.message,
      });
    }
  },

  async createGroup(req, res) {
    try {
      const { name, description, location, level, image } = req.body;
      const userId = req.user.id;

      const newGroup = new Group({
        name,
        description,
        location,
        level,
        image,
        createdBy: userId,
        memberCount: 1,
      });

      await newGroup.save();

      const conversation = new Conversation({
        type: "group",
        participants: [userId],
        name: newGroup.name,
        avatar: newGroup.image,
        groupId: newGroup._id,
        e2eeEnabled: false,
      });

      await conversation.save();

      newGroup.conversationId = conversation._id;
      await newGroup.save();

      const ownerMembership = new GroupMember({
        group: newGroup._id,
        user: userId,
        status: "joined",
        role: "owner",
        joinedAt: new Date(),
      });

      await ownerMembership.save();

      const populatedGroup = await Group.findById(newGroup._id)
        .populate("createdBy", "username fullName avatar")
        .lean();

      const currentUser = await User.findById(userId);

      res.status(201).json({
        success: true,
        message: "Tạo nhóm thành công",
        data: {
          ...populatedGroup,
          status: "joined",
          role: "owner",
          admins: [currentUser.fullName || currentUser.username],
          conversationId: conversation._id,
        },
      });
    } catch (error) {
      console.error("Create group error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi tạo nhóm",
        error: error.message,
      });
    }
  },

  async joinGroup(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const group = await Group.findById(id);
      if (!group) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy nhóm",
        });
      }

      const existingMembership = await GroupMember.findOne({
        group: id,
        user: userId,
      });

      if (existingMembership) {
        return res.status(400).json({
          success: false,
          message: "Bạn đã gửi yêu cầu hoặc đã là thành viên",
        });
      }

      const newMembership = new GroupMember({
        group: id,
        user: userId,
        status: "joined",
        role: "member",
        joinedAt: new Date(),
      });

      await newMembership.save();

      if (group.conversationId) {
        await Conversation.findByIdAndUpdate(group.conversationId, {
          $addToSet: { participants: userId },
        });
      }

      await Group.findByIdAndUpdate(id, {
        $inc: { memberCount: 1 },
      });

      res.json({
        success: true,
        message: "Tham gia nhóm thành công",
        data: {
          status: "joined",
        },
      });
    } catch (error) {
      console.error("Join group error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi gửi yêu cầu tham gia",
        error: error.message,
      });
    }
  },

  async cancelRequest(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const membership = await GroupMember.findOneAndDelete({
        group: id,
        user: userId,
        status: "pending",
      });

      if (!membership) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy yêu cầu tham gia",
        });
      }

      res.json({
        success: true,
        message: "Hủy yêu cầu thành công",
      });
    } catch (error) {
      console.error("Cancel request error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi hủy yêu cầu",
        error: error.message,
      });
    }
  },

  async leaveGroup(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const membership = await GroupMember.findOne({
        group: id,
        user: userId,
        status: "joined",
      });

      if (!membership) {
        return res.status(404).json({
          success: false,
          message: "Bạn không phải thành viên của nhóm",
        });
      }

      if (membership.role === "owner") {
        return res.status(403).json({
          success: false,
          message: "Chủ nhóm không thể rời nhóm. Vui lòng chuyển quyền sở hữu trước.",
        });
      }

      await GroupMember.findByIdAndDelete(membership._id);

      const group = await Group.findById(id);
      if (group && group.conversationId) {
        await Conversation.findByIdAndUpdate(group.conversationId, {
          $pull: { participants: userId },
        });
      }

      await Group.findByIdAndUpdate(id, {
        $inc: { memberCount: -1 },
      });

      res.json({
        success: true,
        message: "Rời nhóm thành công",
      });
    } catch (error) {
      console.error("Leave group error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi rời nhóm",
        error: error.message,
      });
    }
  },

  async getGroupMembers(req, res) {
    try {
      const { id } = req.params;
      const { status = "joined" } = req.query;

      const group = await Group.findById(id);
      if (!group) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy nhóm",
        });
      }

      const members = await GroupMember.find({
        group: id,
        status,
      })
        .populate("user", "username fullName avatar level area")
        .sort({ role: 1, joinedAt: 1 })
        .lean();

      res.json({
        success: true,
        data: members.map((m) => ({
          ...m.user,
          role: m.role,
          status: m.status,
          joinedAt: m.joinedAt,
        })),
      });
    } catch (error) {
      console.error("Get group members error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi lấy danh sách thành viên",
        error: error.message,
      });
    }
  },

  async uploadGroupImage(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No image file provided",
        });
      }

      const b64 = Buffer.from(req.file.buffer).toString("base64");
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;

      const imageUrl = await uploadImage(dataURI, "badminconnect/groups", {
        width: 800,
        height: 450,
      });

      res.json({
        success: true,
        imageUrl,
      });
    } catch (error) {
      console.error("Upload group image error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to upload group image",
        error: error.message,
      });
    }
  },

  async updateGroup(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { name, description, location, level, image } = req.body;

      const membership = await GroupMember.findOne({
        group: id,
        user: userId,
        status: "joined",
        role: { $in: ["owner", "admin"] },
      });

      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "Chỉ admin hoặc nhóm trưởng mới có thể chỉnh sửa nhóm",
        });
      }

      const updateData = {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(location && { location }),
        ...(level && { level }),
        ...(image !== undefined && { image }),
      };

      const group = await Group.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });

      if (!group) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy nhóm",
        });
      }

      if (group.conversationId) {
        await Conversation.findByIdAndUpdate(group.conversationId, {
          name: group.name,
          avatar: group.image,
        });
      }

      res.json({
        success: true,
        data: group,
      });
    } catch (error) {
      console.error("Update group error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi cập nhật nhóm",
        error: error.message,
      });
    }
  },

  async kickMember(req, res) {
    try {
      const { id, userId: targetUserId } = req.params;
      const currentUserId = req.user.id;

      const currentMembership = await GroupMember.findOne({
        group: id,
        user: currentUserId,
        status: "joined",
        role: { $in: ["owner", "admin"] },
      });

      if (!currentMembership) {
        return res.status(403).json({
          success: false,
          message: "Chỉ admin hoặc nhóm trưởng mới có thể kick thành viên",
        });
      }

      const targetMembership = await GroupMember.findOne({
        group: id,
        user: targetUserId,
      });

      if (!targetMembership) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy thành viên",
        });
      }

      if (targetMembership.role === "owner") {
        return res.status(403).json({
          success: false,
          message: "Không thể kick nhóm trưởng",
        });
      }

      if (
        currentMembership.role === "admin" &&
        targetMembership.role === "admin"
      ) {
        return res.status(403).json({
          success: false,
          message: "Admin không thể kick admin khác",
        });
      }

      await GroupMember.findByIdAndDelete(targetMembership._id);

      const group = await Group.findByIdAndUpdate(
        id,
        { $inc: { memberCount: -1 } },
        { new: true }
      );

      if (group.conversationId) {
        await Conversation.findByIdAndUpdate(group.conversationId, {
          $pull: { participants: targetUserId },
        });
      }

      res.json({
        success: true,
        message: "Đã kick thành viên khỏi nhóm",
      });
    } catch (error) {
      console.error("Kick member error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi kick thành viên",
        error: error.message,
      });
    }
  },

  async promoteToAdmin(req, res) {
    try {
      const { id, userId: targetUserId } = req.params;
      const currentUserId = req.user.id;

      const currentMembership = await GroupMember.findOne({
        group: id,
        user: currentUserId,
        status: "joined",
        role: "owner",
      });

      if (!currentMembership) {
        return res.status(403).json({
          success: false,
          message: "Chỉ nhóm trưởng mới có thể thăng cấp admin",
        });
      }

      const targetMembership = await GroupMember.findOne({
        group: id,
        user: targetUserId,
        status: "joined",
      });

      if (!targetMembership) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy thành viên",
        });
      }

      if (targetMembership.role === "owner") {
        return res.status(400).json({
          success: false,
          message: "Không thể thay đổi quyền của nhóm trưởng",
        });
      }

      targetMembership.role = "admin";
      await targetMembership.save();

      res.json({
        success: true,
        message: "Đã thăng cấp thành admin",
      });
    } catch (error) {
      console.error("Promote to admin error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi thăng cấp admin",
        error: error.message,
      });
    }
  },

  async demoteFromAdmin(req, res) {
    try {
      const { id, userId: targetUserId } = req.params;
      const currentUserId = req.user.id;

      const currentMembership = await GroupMember.findOne({
        group: id,
        user: currentUserId,
        status: "joined",
        role: "owner",
      });

      if (!currentMembership) {
        return res.status(403).json({
          success: false,
          message: "Chỉ nhóm trưởng mới có thể hạ cấp admin",
        });
      }

      const targetMembership = await GroupMember.findOne({
        group: id,
        user: targetUserId,
        status: "joined",
      });

      if (!targetMembership) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy thành viên",
        });
      }

      if (targetMembership.role === "owner") {
        return res.status(400).json({
          success: false,
          message: "Không thể thay đổi quyền của nhóm trưởng",
        });
      }

      if (targetMembership.role !== "admin") {
        return res.status(400).json({
          success: false,
          message: "Thành viên này không phải admin",
        });
      }

      targetMembership.role = "member";
      await targetMembership.save();

      res.json({
        success: true,
        message: "Đã hạ cấp xuống thành viên",
      });
    } catch (error) {
      console.error("Demote from admin error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi hạ cấp admin",
        error: error.message,
      });
    }
  },

  async deleteGroup(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const membership = await GroupMember.findOne({
        group: id,
        user: userId,
        status: "joined",
        role: "owner",
      });

      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "Chỉ nhóm trưởng mới có thể xóa nhóm",
        });
      }

      const group = await Group.findById(id);
      if (!group) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy nhóm",
        });
      }

      if (group.conversationId) {
        await Conversation.findByIdAndDelete(group.conversationId);
      }

      await GroupMember.deleteMany({ group: id });
      await Group.findByIdAndDelete(id);

      res.json({
        success: true,
        message: "Đã xóa nhóm thành công",
      });
    } catch (error) {
      console.error("Delete group error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi khi xóa nhóm",
        error: error.message,
      });
    }
  },

  async ensureGroupConversation(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const group = await Group.findById(id);
      if (!group) {
        return res.status(404).json({
          success: false,
          message: "Group not found",
        });
      }

      const membership = await GroupMember.findOne({
        group: id,
        user: userId,
        status: "joined",
      });

      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "You are not a member of this group",
        });
      }

      if (group.conversationId) {
        const existingConversation = await Conversation.findById(group.conversationId);
        if (existingConversation) {
          return res.json({
            success: true,
            conversationId: group.conversationId,
            message: "Conversation already exists",
          });
        }
      }

      const members = await GroupMember.find({
        group: id,
        status: "joined",
      }).select("user");

      const participantIds = members.map((m) => m.user);

      const conversation = new Conversation({
        type: "group",
        participants: participantIds,
        name: group.name,
        avatar: group.image,
      });

      await conversation.save();

      group.conversationId = conversation._id;
      await group.save();

      res.json({
        success: true,
        conversationId: conversation._id,
        message: "Conversation created successfully",
      });
    } catch (error) {
      console.error("Ensure group conversation error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to ensure conversation",
        error: error.message,
      });
    }
  },
};

module.exports = groupController;
