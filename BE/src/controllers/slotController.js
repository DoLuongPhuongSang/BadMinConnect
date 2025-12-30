const Slot = require("../models/Slot");
const Booking = require("../models/Booking");
const Court = require("../models/Court");
const { uploadImageBuffer } = require("../config/cloudinary");

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

exports.createSlot = async (req, res) => {
  try {
    const {
      courtId,
      title,
      description,
      date,
      startTime,
      endTime,
      level,
      playType,
      shuttleType,
      maxPlayers,
      missingPlayers,
      pricePerPerson,
      images,
      location,
      address,
    } = req.body;

    let parsedLocation = null;

    if (location) {
      try {
        parsedLocation = JSON.parse(location);
      } catch (err) {
        return res.status(400).json({ message: "Invalid JSON for location" });
      }
    }

    if (
      !parsedLocation ||
      !parsedLocation.coordinates ||
      parsedLocation.coordinates.length !== 2
    ) {
      return res.status(400).json({ message: "Valid location coordinates are required" });
    }

    let uploadedImages = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const imageUrl = await uploadImageBuffer(file.buffer);
        uploadedImages.push(imageUrl);
      }
    }

    const slot = new Slot({
      court: courtId || null,
      organizer: req.user._id,
      title,
      description,
      date: new Date(date),
      startTime,
      endTime,
      level,
      playType,
      shuttleType,
      maxPlayers,
      missingPlayers,
      pricePerPerson,
      images: uploadedImages,
      location: {
        type: "Point",
        coordinates: parsedLocation.coordinates,
      },
      address,
      status: "open",
    });

    await slot.save();

    const populatedSlot = await Slot.findById(slot._id)
      .populate("organizer", "username avatar rating")
      .populate("court", "name address images");

    res.status(201).json(populatedSlot);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getSlots = async (req, res) => {
  try {
    const {
      lat,
      lng,
      radius = 10,
      date,
      level,
      playType,
      status,
      minPrice,
      maxPrice,
      page = 1,
      limit = 20,
    } = req.query;

    let query = {};

    if (lat && lng) {
      const radiusInMeters = parseFloat(radius) * 1000;
      query.location = {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: radiusInMeters,
        },
      };
    }

    if (date) {
      const targetDate = new Date(date);
      const startOfDay = new Date(targetDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(targetDate);
      endOfDay.setHours(23, 59, 59, 999);

      query.date = {
        $gte: startOfDay,
        $lte: endOfDay,
      };
    } else {
      query.date = { $gte: new Date() };
    }

    if (level) {
      query.level = level;
    }

    if (playType) {
      query.playType = playType;
    }

    if (status) {
      query.status = status;
    } else {
      query.status = { $in: ["open", "full"] };
    }

    if (minPrice) {
      query.pricePerPerson = { ...query.pricePerPerson, $gte: parseFloat(minPrice) };
    }

    if (maxPrice) {
      query.pricePerPerson = { ...query.pricePerPerson, $lte: parseFloat(maxPrice) };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const slots = await Slot.find(query)
      .populate("organizer", "username avatar rating")
      .populate("court", "name address images")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ date: 1, startTime: 1 });

    const total = await Slot.countDocuments(query);

    const slotsWithDistance = lat && lng ? slots.map(slot => {
      const distance = calculateDistance(
        parseFloat(lat),
        parseFloat(lng),
        slot.location.coordinates[1],
        slot.location.coordinates[0]
      );

      return {
        ...slot.toObject(),
        distance: Math.round(distance * 100) / 100,
      };
    }) : slots;

    res.json({
      slots: slotsWithDistance,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getSlotById = async (req, res) => {
  try {
    const { id } = req.params;

    const slot = await Slot.findById(id)
      .populate("organizer", "username email phone avatar rating bio")
      .populate("court", "name address images priceRange rating")
      .populate("participants.user", "username avatar rating");

    if (!slot) {
      return res.status(404).json({ message: "Slot not found" });
    }

    res.json(slot);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateSlot = async (req, res) => {
  try {
    const { id } = req.params;

    const slot = await Slot.findById(id);

    if (!slot) {
      return res.status(404).json({ message: "Slot not found" });
    }

    if (slot.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this slot" });
    }

    const {
      courtId,
      title,
      description,
      date,
      startTime,
      endTime,
      level,
      playType,
      shuttleType,
      maxPlayers,
      missingPlayers,
      pricePerPerson,
      location,
      address,
      images,
      ...otherFields
    } = req.body;

    const updateData = { ...otherFields };

    if (courtId !== undefined) updateData.court = courtId || null;
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (date !== undefined) updateData.date = new Date(date);
    if (startTime !== undefined) updateData.startTime = startTime;
    if (endTime !== undefined) updateData.endTime = endTime;
    if (level !== undefined) updateData.level = level;
    if (playType !== undefined) updateData.playType = playType;
    if (shuttleType !== undefined) updateData.shuttleType = shuttleType;
    if (maxPlayers !== undefined) updateData.maxPlayers = maxPlayers;
    if (missingPlayers !== undefined) updateData.missingPlayers = missingPlayers;
    if (pricePerPerson !== undefined) updateData.pricePerPerson = pricePerPerson;
    if (address !== undefined) updateData.address = address;

    if (location) {
      try {
        const parsedLocation = typeof location === 'string' ? JSON.parse(location) : location;
        if (parsedLocation && parsedLocation.coordinates && parsedLocation.coordinates.length === 2) {
          updateData.location = {
            type: "Point",
            coordinates: parsedLocation.coordinates,
          };
        }
      } catch (err) {
        return res.status(400).json({ message: "Invalid JSON for location" });
      }
    }

    if (req.files && req.files.length > 0) {
      const uploadedImages = [];
      for (const file of req.files) {
        const imageUrl = await uploadImageBuffer(file.buffer);
        uploadedImages.push(imageUrl);
      }
      updateData.images = uploadedImages;
    }

    const updatedSlot = await Slot.findByIdAndUpdate(id, updateData, { new: true })
      .populate("organizer", "username avatar rating")
      .populate("court", "name address images");

    res.json(updatedSlot);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteSlot = async (req, res) => {
  try {
    const { id } = req.params;

    const slot = await Slot.findById(id);

    if (!slot) {
      return res.status(404).json({ message: "Slot not found" });
    }

    if (slot.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this slot" });
    }

    await Slot.findByIdAndDelete(id);

    res.json({ message: "Slot deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.joinSlot = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentMethod = "cash" } = req.body;

    const slot = await Slot.findById(id);

    if (!slot) {
      return res.status(404).json({ message: "Slot not found" });
    }

    if (slot.status === "full") {
      return res.status(400).json({ message: "Slot is already full" });
    }

    if (slot.status === "cancelled") {
      return res.status(400).json({ message: "Slot has been cancelled" });
    }

    if (slot.organizer.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot join your own slot" });
    }

    const alreadyJoined = slot.participants.some(
      p => p.user.toString() === req.user._id.toString() && p.status === "confirmed"
    );

    if (alreadyJoined) {
      return res.status(400).json({ message: "Already joined this slot" });
    }

    slot.participants.push({
      user: req.user._id,
      joinedAt: new Date(),
      status: "confirmed",
    });

    await slot.save();

    const booking = new Booking({
      user: req.user._id,
      slot: slot._id,
      court: slot.court,
      bookingDate: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      totalPrice: slot.pricePerPerson,
      paymentMethod,
      paymentStatus: paymentMethod === "cash" ? "pending" : "pending",
      status: "confirmed",
    });

    await booking.save();

    const updatedSlot = await Slot.findById(id)
      .populate("organizer", "username avatar rating")
      .populate("participants.user", "username avatar rating");

    res.json({
      message: "Successfully joined the slot",
      slot: updatedSlot,
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.leaveSlot = async (req, res) => {
  try {
    const { id } = req.params;

    const slot = await Slot.findById(id);

    if (!slot) {
      return res.status(404).json({ message: "Slot not found" });
    }

    const participantIndex = slot.participants.findIndex(
      p => p.user.toString() === req.user._id.toString() && p.status === "confirmed"
    );

    if (participantIndex === -1) {
      return res.status(400).json({ message: "You are not in this slot" });
    }

    slot.participants[participantIndex].status = "cancelled";

    await slot.save();

    await Booking.findOneAndUpdate(
      { user: req.user._id, slot: slot._id, status: "confirmed" },
      { status: "cancelled" }
    );

    const updatedSlot = await Slot.findById(id)
      .populate("organizer", "username avatar rating")
      .populate("participants.user", "username avatar rating");

    res.json({
      message: "Successfully left the slot",
      slot: updatedSlot,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMySlots = async (req, res) => {
  try {
    const { type = "joined" } = req.query;

    let query = {};

    if (type === "organized") {
      query.organizer = req.user._id;
    } else if (type === "joined") {
      query["participants.user"] = req.user._id;
      query["participants.status"] = "confirmed";
    }

    const slots = await Slot.find(query)
      .populate("organizer", "username avatar rating")
      .populate("court", "name address")
      .sort({ date: -1, startTime: -1 });

    res.json(slots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
