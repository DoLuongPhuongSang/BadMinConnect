const express = require("express");
const router = express.Router();
const slotController = require("../controllers/slotController");
const { protect } = require("../middleware/auth");

router.get("/", slotController.getSlots);
router.get("/my", protect, slotController.getMySlots);
router.get("/:id", slotController.getSlotById);

router.post("/", protect, slotController.createSlot);
router.put("/:id", protect, slotController.updateSlot);
router.delete("/:id", protect, slotController.deleteSlot);

router.post("/:id/join", protect, slotController.joinSlot);
router.delete("/:id/leave", protect, slotController.leaveSlot);

module.exports = router;
