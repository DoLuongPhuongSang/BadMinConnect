require("dotenv").config();
const mongoose = require("mongoose");
const Court = require("../models/Court");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

const sampleCourts = [
  {
    name: "San Cau Long Phu Tho",
    description: "San cau long chat luong cao, day du tien nghi",
    address: "123 Duong 3/2, Phuong 12, Quan 10, TP.HCM",
    location: {
      type: "Point",
      coordinates: [106.660172, 10.762622],
    },
    type: "indoor",
    priceRange: {
      min: 50000,
      max: 80000,
    },
    rating: 4.5,
    totalReviews: 120,
    openingHours: [
      { dayOfWeek: 0, openTime: "06:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 1, openTime: "06:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 2, openTime: "06:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 3, openTime: "06:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 4, openTime: "06:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 5, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 6, openTime: "06:00", closeTime: "23:00", isOpen: true },
    ],
    totalCourts: 5,
    amenities: ["parking", "shower", "locker", "water"],
    phoneNumber: "0909123456",
    images: [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea",
      "https://images.unsplash.com/photo-1551958219-acbc608c6377",
    ],
    isActive: true,
  },
  {
    name: "San Tan Binh Premium",
    description: "San VIP, dieu hoa, am thanh hien dai",
    address: "45 Tran Van On, Tan Binh, TP.HCM",
    location: {
      type: "Point",
      coordinates: [106.652977, 10.799869],
    },
    type: "indoor",
    priceRange: {
      min: 100000,
      max: 150000,
    },
    rating: 4.8,
    totalReviews: 89,
    openingHours: [
      { dayOfWeek: 0, openTime: "07:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 1, openTime: "07:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 2, openTime: "07:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 3, openTime: "07:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 4, openTime: "07:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 5, openTime: "07:00", closeTime: "24:00", isOpen: true },
      { dayOfWeek: 6, openTime: "06:00", closeTime: "24:00", isOpen: true },
    ],
    totalCourts: 4,
    amenities: ["parking", "shower", "locker", "water", "ac", "cafe"],
    phoneNumber: "0912345678",
    images: [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0",
      "https://images.unsplash.com/photo-1617883861744-76b0dc009a49",
    ],
    isActive: true,
  },
  {
    name: "San Quan 11",
    description: "San gia re, chat luong tot",
    address: "789 Le Dai Hanh, Quan 11, TP.HCM",
    location: {
      type: "Point",
      coordinates: [106.643333, 10.755556],
    },
    type: "outdoor",
    priceRange: {
      min: 30000,
      max: 50000,
    },
    rating: 4.0,
    totalReviews: 67,
    openingHours: [
      { dayOfWeek: 0, openTime: "05:00", closeTime: "21:00", isOpen: true },
      { dayOfWeek: 1, openTime: "05:00", closeTime: "21:00", isOpen: true },
      { dayOfWeek: 2, openTime: "05:00", closeTime: "21:00", isOpen: true },
      { dayOfWeek: 3, openTime: "05:00", closeTime: "21:00", isOpen: true },
      { dayOfWeek: 4, openTime: "05:00", closeTime: "21:00", isOpen: true },
      { dayOfWeek: 5, openTime: "05:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 6, openTime: "05:00", closeTime: "22:00", isOpen: true },
    ],
    totalCourts: 3,
    amenities: ["parking", "water"],
    phoneNumber: "0923456789",
    images: [
      "https://images.unsplash.com/photo-1553778263-73a83bab9b0c",
    ],
    isActive: true,
  },
  {
    name: "San Binh Thanh Sport",
    description: "San rong rai, thoang mat",
    address: "234 Xo Viet Nghe Tinh, Binh Thanh, TP.HCM",
    location: {
      type: "Point",
      coordinates: [106.713333, 10.801111],
    },
    type: "indoor",
    priceRange: {
      min: 60000,
      max: 90000,
    },
    rating: 4.3,
    totalReviews: 156,
    openingHours: [
      { dayOfWeek: 0, openTime: "06:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 1, openTime: "06:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 2, openTime: "06:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 3, openTime: "06:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 4, openTime: "06:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 5, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 6, openTime: "06:00", closeTime: "23:00", isOpen: true },
    ],
    totalCourts: 6,
    amenities: ["parking", "shower", "locker", "water", "cafe"],
    phoneNumber: "0934567890",
    images: [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1",
    ],
    isActive: true,
  },
  {
    name: "San Thu Duc Arena",
    description: "San hien dai, phuc vu chuyen nghiep",
    address: "567 Vo Van Ngan, Thu Duc, TP.HCM",
    location: {
      type: "Point",
      coordinates: [106.772222, 10.850000],
    },
    type: "indoor",
    priceRange: {
      min: 70000,
      max: 120000,
    },
    rating: 4.6,
    totalReviews: 203,
    openingHours: [
      { dayOfWeek: 0, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 1, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 2, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 3, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 4, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 5, openTime: "06:00", closeTime: "24:00", isOpen: true },
      { dayOfWeek: 6, openTime: "06:00", closeTime: "24:00", isOpen: true },
    ],
    totalCourts: 8,
    amenities: ["parking", "shower", "locker", "water", "ac", "cafe", "shop"],
    phoneNumber: "0945678901",
    images: [
      "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6",
    ],
    isActive: true,
  },
  {
    name: "San Phu Nhuan Club",
    description: "San cao cap cho thanh vien",
    address: "890 Phan Dinh Phung, Phu Nhuan, TP.HCM",
    location: {
      type: "Point",
      coordinates: [106.680278, 10.797778],
    },
    type: "indoor",
    priceRange: {
      min: 120000,
      max: 200000,
    },
    rating: 4.9,
    totalReviews: 78,
    openingHours: [
      { dayOfWeek: 0, openTime: "07:00", closeTime: "22:00", isOpen: true },
      { dayOfWeek: 1, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 2, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 3, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 4, openTime: "06:00", closeTime: "23:00", isOpen: true },
      { dayOfWeek: 5, openTime: "06:00", closeTime: "24:00", isOpen: true },
      { dayOfWeek: 6, openTime: "07:00", closeTime: "23:00", isOpen: true },
    ],
    totalCourts: 3,
    amenities: ["parking", "shower", "locker", "water", "ac", "cafe", "shop", "sauna"],
    phoneNumber: "0956789012",
    images: [
      "https://images.unsplash.com/photo-1554068865-24cecd4e34b8",
    ],
    isActive: true,
  },
];

const seedCourts = async () => {
  try {
    await connectDB();

    console.log("Clearing existing courts...");
    await Court.deleteMany({});

    console.log("Inserting sample courts...");
    const courts = await Court.insertMany(sampleCourts);

    console.log(`Successfully seeded ${courts.length} courts!`);
    console.log("\nSample court data:");
    courts.forEach((court, index) => {
      console.log(`${index + 1}. ${court.name}`);
      console.log(`   ID: ${court.id}`);
      console.log(`   Lat: ${court.lat}, Lng: ${court.lng}`);
      console.log(`   Price: ${court.price}đ`);
      console.log(`   Type: ${court.type}`);
      console.log(`   Open: ${court.open} - Close: ${court.close}`);
      console.log(`   Rating: ${court.rating}`);
      console.log();
    });

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
};

seedCourts();
