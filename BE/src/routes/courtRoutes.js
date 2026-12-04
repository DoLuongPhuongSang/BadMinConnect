const express = require("express");
const router = express.Router();
const courtController = require("../controllers/courtController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.get("/", courtController.getCourts);
router.get("/map", courtController.getCourtsOnMap);
router.post("/seed", courtController.seedCourts);
router.get("/:id", courtController.getCourtById);
router.get("/:id/availability", courtController.getCourtAvailability);

router.post("/upload", protect, upload.array("images", 5), courtController.uploadCourtImages);
router.post("/", protect, courtController.createCourt);
router.put("/:id", protect, courtController.updateCourt);
router.delete("/:id", protect, courtController.deleteCourt);

module.exports = router;
