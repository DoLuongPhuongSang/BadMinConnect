const express = require("express");
const router = express.Router();
const groupMessageController = require("../controllers/groupMessageController");
const { protect } = require("../middleware/auth");

// All routes require authentication
router.use(protect);

// Get group messages
router.get("/:groupId", groupMessageController.getGroupMessages);

module.exports = router;
