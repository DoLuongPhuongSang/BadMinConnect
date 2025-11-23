const Court = require("../models/Court");

exports.getCourts = async (req, res) => {
  try {
    console.log("GET /api/courts called");
    const courts = await Court.find({});
    console.log("Courts returned:", courts.length);
    res.json(courts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.createCourt = async (req, res) => {
  try {
    const court = await Court.create(req.body);
    res.status(201).json({
      success: true,
      court,
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};
