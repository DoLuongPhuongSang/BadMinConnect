const express = require("express");
const router = express.Router();
const groupController = require("../controllers/groupController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.use(protect);

router.get("/", groupController.getAllGroups);
router.get("/my-groups", groupController.getMyGroups);
router.get("/pending", groupController.getPendingGroups);
router.get("/:id", groupController.getGroupById);
router.get("/:id/members", groupController.getGroupMembers);
router.post("/:id/ensure-conversation", groupController.ensureGroupConversation);

router.post("/", groupController.createGroup);
router.post("/upload-image", upload.single("image"), groupController.uploadGroupImage);
router.post("/:id/join", groupController.joinGroup);

router.put("/:id", groupController.updateGroup);
router.put("/:id/members/:userId/promote", groupController.promoteToAdmin);
router.put("/:id/members/:userId/demote", groupController.demoteFromAdmin);

router.delete("/:id", groupController.deleteGroup);
router.delete("/:id/cancel", groupController.cancelRequest);
router.delete("/:id/leave", groupController.leaveGroup);
router.delete("/:id/members/:userId", groupController.kickMember);

module.exports = router;
