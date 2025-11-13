const express = require("express");

const router = express.Router();

const userController = require("../controllers/userController");

const { protect } = require("../middleware/auth");

router.use(protect);

router.get("/players", userController.getPlayers);

router.get("/players/:playerId", userController.getPlayerById);

router.put("/profile", userController.updateProfile);

module.exports = router;
