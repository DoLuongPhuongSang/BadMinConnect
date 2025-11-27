const Court = require("../models/Court");
const Slot = require("../models/Slot");
const { uploadImage } = require("../config/cloudinary");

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

exports.seedCourts = async (req, res) => {
  try {
    const sampleCourts = [
      {
        name: "San Cau Long Phu Tho",
        description: "San cau long chat luong cao",
        address: "123 Duong 3/2, Phuong 12, Quan 10, TP.HCM",
        location: { type: "Point", coordinates: [106.660172, 10.762622] },
        type: "indoor",
        priceRange: { min: 50000, max: 80000 },
        rating: 4.5,
        totalReviews: 120,
        totalCourts: 5,
        phoneNumber: "0909123456",
        images: [
          "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea",
          "https://images.unsplash.com/photo-1551958219-acbc608c6377",
        ],
        isActive: true,
      },
      {
        name: "San Tan Binh Premium",
        description: "San VIP, dieu hoa",
        address: "45 Tran Van On, Tan Binh, TP.HCM",
        location: { type: "Point", coordinates: [106.652977, 10.799869] },
        type: "indoor",
        priceRange: { min: 100000, max: 150000 },
        rating: 4.8,
        totalReviews: 89,
        totalCourts: 4,
        phoneNumber: "0912345678",
        images: [
          "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0",
          "https://images.unsplash.com/photo-1617883861744-76b0dc009a49",
        ],
        isActive: true,
      },
      {
        name: "San Quan 11",
        description: "San gia re",
        address: "789 Le Dai Hanh, Quan 11, TP.HCM",
        location: { type: "Point", coordinates: [106.643333, 10.755556] },
        type: "outdoor",
        priceRange: { min: 30000, max: 50000 },
        rating: 4.0,
        totalReviews: 67,
        totalCourts: 3,
        phoneNumber: "0923456789",
        images: [
          "https://images.unsplash.com/photo-1553778263-73a83bab9b0c",
        ],
        isActive: true,
      },
    ];

    await Court.deleteMany({});
    const courts = await Court.insertMany(sampleCourts);

    res.json({
      message: "Seed data successfully",
      count: courts.length,
      courts,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Seed failed: " + err.message });
  }
};

exports.uploadCourtImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    const uploadPromises = req.files.map(async (file) => {
      const b64 = Buffer.from(file.buffer).toString("base64");
      const dataURI = `data:${file.mimetype};base64,${b64}`;
      return await uploadImage(dataURI);
    });

    const imageUrls = await Promise.all(uploadPromises);

    res.json({
      message: "Images uploaded successfully",
      urls: imageUrls,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: "Upload failed: " + error.message });
  }
};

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

const checkOpeningHours = (court, targetTime) => {
  const date = new Date(targetTime);
  const dayOfWeek = date.getDay();
  const currentTime = date.toTimeString().substring(0, 5);

  const schedule = court.openingHours.find(h => h.dayOfWeek === dayOfWeek);

  if (!schedule || !schedule.isOpen) {
    return false;
  }

  return currentTime >= schedule.openTime && currentTime <= schedule.closeTime;
};

const calculateCourtStatus = async (court, targetTime) => {
  if (!court.isActive) {
    return {
      status: "closed",
      statusColor: "#808080",
      availableSlots: 0,
    };
  }

  const isOpen = checkOpeningHours(court, targetTime);

  if (!isOpen) {
    return {
      status: "closed",
      statusColor: "#808080",
      availableSlots: 0,
    };
  }

  const targetDate = new Date(targetTime);
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);

  const targetTimeStr = targetDate.toTimeString().substring(0, 5);

  const activeSlots = await Slot.countDocuments({
    court: court._id,
    date: {
      $gte: startOfDay,
      $lte: endOfDay,
    },
    status: { $in: ["open", "full"] },
    startTime: { $lte: targetTimeStr },
    endTime: { $gte: targetTimeStr },
  });

  const available = court.totalCourts - activeSlots;

  if (available <= 0) {
    return {
      status: "full",
      statusColor: "#FFA500",
      availableSlots: 0,
    };
  }

  return {
    status: "available",
    statusColor: "#00FF00",
    availableSlots: available,
  };
};

exports.getCourtsOnMap = async (req, res) => {
  try {
    const { lat, lng, radius = 5, time, minPrice, maxPrice, amenities, rating } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: "Latitude and longitude are required" });
    }

    const targetTime = time ? new Date(time) : new Date();
    const radiusInMeters = parseFloat(radius) * 1000;

    let query = {
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: radiusInMeters,
        },
      },
      isActive: true,
    };

    if (minPrice || maxPrice) {
      query["priceRange.min"] = { $gte: parseFloat(minPrice || 0) };
      query["priceRange.max"] = { $lte: parseFloat(maxPrice || 999999999) };
    }

    if (amenities) {
      const amenitiesArray = amenities.split(",");
      query.amenities = { $all: amenitiesArray };
    }

    if (rating) {
      query.rating = { $gte: parseFloat(rating) };
    }

    const courts = await Court.find(query).limit(100);

    const courtsWithStatus = await Promise.all(
      courts.map(async (court) => {
        const statusInfo = await calculateCourtStatus(court, targetTime);
        const distance = calculateDistance(
          parseFloat(lat),
          parseFloat(lng),
          court.location.coordinates[1],
          court.location.coordinates[0]
        );

        return {
          _id: court._id,
          name: court.name,
          location: court.location,
          address: court.address,
          priceRange: court.priceRange,
          rating: court.rating,
          images: court.images,
          distance: Math.round(distance * 100) / 100,
          totalCourts: court.totalCourts,
          ...statusInfo,
        };
      })
    );

    const summary = {
      total: courtsWithStatus.length,
      available: courtsWithStatus.filter(c => c.status === "available").length,
      full: courtsWithStatus.filter(c => c.status === "full").length,
      closed: courtsWithStatus.filter(c => c.status === "closed").length,
    };

    res.json({
      courts: courtsWithStatus,
      summary,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCourtById = async (req, res) => {
  try {
    const { id } = req.params;

    const court = await Court.findById(id).populate("owner", "username email phone avatar");

    if (!court) {
      return res.status(404).json({ message: "Court not found" });
    }

    const nearbySlots = await Slot.find({
      court: court._id,
      date: { $gte: new Date() },
      status: { $in: ["open", "full"] },
    })
      .populate("organizer", "username avatar rating")
      .limit(10)
      .sort({ date: 1, startTime: 1 });

    res.json({
      court,
      nearbySlots,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCourtAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, startTime, endTime } = req.query;

    const court = await Court.findById(id);

    if (!court) {
      return res.status(404).json({ message: "Court not found" });
    }

    const targetDate = new Date(date);
    const targetDateTime = new Date(date + "T" + startTime);

    const isOpen = checkOpeningHours(court, targetDateTime);

    if (!isOpen) {
      return res.json({
        isOpen: false,
        availableSlots: 0,
        bookedSlots: [],
        status: "closed",
      });
    }

    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const bookedSlots = await Slot.find({
      court: court._id,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: { $in: ["open", "full"] },
      $or: [
        {
          startTime: { $lte: startTime },
          endTime: { $gt: startTime },
        },
        {
          startTime: { $lt: endTime },
          endTime: { $gte: endTime },
        },
        {
          startTime: { $gte: startTime },
          endTime: { $lte: endTime },
        },
      ],
    }).populate("organizer", "username");

    const available = court.totalCourts - bookedSlots.length;

    res.json({
      isOpen: true,
      availableSlots: available,
      bookedSlots,
      status: available > 0 ? "available" : "full",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createCourt = async (req, res) => {
  try {
    const {
      name,
      description,
      address,
      location,
      images,
      amenities,
      openingHours,
      priceRange,
      totalCourts,
      phoneNumber,
    } = req.body;

    const court = new Court({
      name,
      description,
      address,
      location,
      owner: req.user._id,
      images,
      amenities,
      openingHours,
      priceRange,
      totalCourts,
      phoneNumber,
    });

    await court.save();

    res.status(201).json(court);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateCourt = async (req, res) => {
  try {
    const { id } = req.params;

    const court = await Court.findById(id);

    if (!court) {
      return res.status(404).json({ message: "Court not found" });
    }

    if (court.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this court" });
    }

    const updatedCourt = await Court.findByIdAndUpdate(id, req.body, { new: true });

    res.json(updatedCourt);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteCourt = async (req, res) => {
  try {
    const { id } = req.params;

    const court = await Court.findById(id);

    if (!court) {
      return res.status(404).json({ message: "Court not found" });
    }

    if (court.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this court" });
    }

    await Court.findByIdAndDelete(id);

    res.json({ message: "Court deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
