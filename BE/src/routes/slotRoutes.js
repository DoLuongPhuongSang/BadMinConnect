const express = require("express");
const router = express.Router();
const slotController = require("../controllers/slotController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.get("/", slotController.getSlots);
router.get("/my", protect, slotController.getMySlots);
router.get("/:id", slotController.getSlotById);

// CREATE SLOT
router.post(
  "/",
  protect,
  upload.array("images", 5), 
  slotController.createSlot
);

// UPDATE SLOT
router.put(
  "/:id",
  protect,
  upload.array("images", 5), 
  slotController.updateSlot
);

// DELETE
router.delete("/:id", protect, slotController.deleteSlot);

// JOIN / LEAVE
router.post("/:id/join", protect, slotController.joinSlot);
router.delete("/:id/leave", protect, slotController.leaveSlot);

module.exports = router;
