const express = require("express");
const router = express.Router();
const groupController = require("../controllers/groupController");
const { protect } = require("../middleware/auth");

router.use(protect);

router.get("/", groupController.getAllGroups);
router.get("/my-groups", groupController.getMyGroups);
router.get("/pending", groupController.getPendingGroups);
router.get("/:id", groupController.getGroupById);
router.get("/:id/members", groupController.getGroupMembers);

router.post("/", groupController.createGroup);
router.post("/:id/join", groupController.joinGroup);

router.delete("/:id/cancel", groupController.cancelRequest);
router.delete("/:id/leave", groupController.leaveGroup);

module.exports = router;
