const mongoose = require("mongoose");

const openingHourSchema = new mongoose.Schema({
  dayOfWeek: {
    type: Number,
    required: true,
    min: 0,
    max: 6,
  },
  openTime: {
    type: String,
    required: true,
  },
  closeTime: {
    type: String,
    required: true,
  },
  isOpen: {
    type: Boolean,
    default: true,
  },
}, { _id: false });

const courtSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: 1000,
    },
    address: {
      type: String,
      required: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    images: {
      type: [String],
      default: [],
    },
    amenities: {
      type: [String],
      default: [],
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    openingHours: {
      type: [openingHourSchema],
      default: [
        { dayOfWeek: 0, openTime: "06:00", closeTime: "22:00", isOpen: true },
        { dayOfWeek: 1, openTime: "06:00", closeTime: "22:00", isOpen: true },
        { dayOfWeek: 2, openTime: "06:00", closeTime: "22:00", isOpen: true },
        { dayOfWeek: 3, openTime: "06:00", closeTime: "22:00", isOpen: true },
        { dayOfWeek: 4, openTime: "06:00", closeTime: "22:00", isOpen: true },
        { dayOfWeek: 5, openTime: "06:00", closeTime: "22:00", isOpen: true },
        { dayOfWeek: 6, openTime: "06:00", closeTime: "22:00", isOpen: true },
      ],
    },
    priceRange: {
      min: {
        type: Number,
        default: 0,
      },
      max: {
        type: Number,
        default: 0,
      },
    },
    type: {
      type: String,
      enum: ["indoor", "outdoor"],
      default: "indoor",
    },
    totalCourts: {
      type: Number,
      default: 1,
    },
    phoneNumber: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

courtSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

courtSchema.virtual("lat").get(function () {
  return this.location.coordinates[1];
});

courtSchema.virtual("lng").get(function () {
  return this.location.coordinates[0];
});

courtSchema.virtual("price").get(function () {
  return this.priceRange.max || this.priceRange.min || 0;
});

courtSchema.virtual("open").get(function () {
  if (this.openingHours && this.openingHours.length > 0) {
    return this.openingHours[0].openTime;
  }
  return "06:00";
});

courtSchema.virtual("close").get(function () {
  if (this.openingHours && this.openingHours.length > 0) {
    return this.openingHours[0].closeTime;
  }
  return "22:00";
});

courtSchema.index({ location: "2dsphere" });
courtSchema.index({ isActive: 1, rating: -1 });
courtSchema.index({ name: "text", description: "text", address: "text" });

const Court = mongoose.model("Court", courtSchema);

module.exports = Court;
