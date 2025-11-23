const mongoose = require("mongoose");

const courtSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: Number,
  rating: Number,
  type: { type: String, enum: ["indoor", "outdoor"] },
  lat: Number,
  lng: Number,
  open: String,
  close: String,
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// thêm field id (string)
courtSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

module.exports = mongoose.model("Court", courtSchema);
