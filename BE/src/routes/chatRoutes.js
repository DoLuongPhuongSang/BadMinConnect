const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chatController");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/conversations", chatController.getConversations);
router.get(
  "/conversations/:conversationId/messages",
  chatController.getMessages
);
router.get(
  "/conversations/:conversationId/key",
  chatController.getConversationKey
);
router.post("/conversations", chatController.createConversation);
router.get("/users/search", chatController.searchUsers);
router.post("/reset-conversation-keys", chatController.resetConversationKeys);

module.exports = router;
