const express = require("express");
const router = express.Router();
const controller = require("../controllers/courtController");

router.get("/", controller.getCourts);
router.post("/", controller.createCourt); 

module.exports = router;
