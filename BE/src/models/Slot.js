const mongoose = require("mongoose");

const participantSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled"],
    default: "confirmed",
  },
}, { _id: false });

const slotSchema = new mongoose.Schema(
  {
    court: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Court",
      default: null,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: 500,
    },
    date: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },
    playType: {
      type: String,
      enum: ["singles", "doubles", "mixed"],
      required: true,
    },
    shuttleType: {
      type: String,
      enum: ["plastic", "feather"],
      default: "feather",
    },
    maxPlayers: {
      type: Number,
      required: true,
      min: 2,
    },
    currentPlayers: {
      type: Number,
      default: 1,
    },
    missingPlayers: {
      type: Number,
      required: true,
    },
    pricePerPerson: {
      type: Number,
      required: true,
      min: 0,
    },
    images: {
      type: [String],
      default: [],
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
    address: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["open", "full", "cancelled", "completed"],
      default: "open",
    },
    participants: {
      type: [participantSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

slotSchema.index({ location: "2dsphere" });
slotSchema.index({ date: 1, status: 1, startTime: 1 });
slotSchema.index({ organizer: 1, status: 1 });
slotSchema.index({ status: 1, date: 1 });

slotSchema.pre("save", function (next) {
  this.currentPlayers = 1 + this.participants.filter(p => p.status === "confirmed").length;

  if (this.currentPlayers >= this.maxPlayers) {
    this.status = "full";
  } else if (this.status === "full" && this.currentPlayers < this.maxPlayers) {
    this.status = "open";
  }

  next();
});

const Slot = mongoose.model("Slot", slotSchema);

module.exports = Slot;
