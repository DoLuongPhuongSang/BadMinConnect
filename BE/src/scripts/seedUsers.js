const mongoose = require("mongoose");
require("dotenv").config();
const User = require("../models/User");
const { generateKeyPair } = require("../utils/crypto");

const testUsers = [
  {
    username: "testuser1",
    email: "testuser1@test.com",
    password: "Test123456",
    phone: "0123456789",
    dateOfBirth: new Date("1995-01-15"),
    gender: "Nam",
    fullName: "Nguyễn Văn Test",
    level: "Khá",
    area: "TP.HCM",
  },
  {
    username: "testuser2",
    email: "testuser2@test.com",
    password: "Test123456",
    phone: "0987654321",
    dateOfBirth: new Date("1998-05-20"),
    gender: "Nữ",
    fullName: "Trần Thị Test",
    level: "Trung bình",
    area: "Hà Nội",
  },
  {
    username: "admin",
    email: "admin@test.com",
    password: "Admin123456",
    phone: "0900000000",
    dateOfBirth: new Date("1990-01-01"),
    gender: "Nam",
    fullName: "Admin User",
    level: "Chuyên nghiệp",
    area: "TP.HCM",
  },
];

async function seedUsers() {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/yourdb";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    // Xóa các test users cũ nếu có
    for (const userData of testUsers) {
      await User.deleteOne({ email: userData.email });
    }
    console.log("Cleaned up old test users");

    // Tạo các test users mới
    for (const userData of testUsers) {
      // Generate key pair cho E2EE
      const { publicKey, privateKey } = generateKeyPair();

      const user = new User({
        ...userData,
        publicKey,
        privateKey, // Lưu private key để test (trong production không nên lưu)
      });

      await user.save();
      console.log(`✓ Created user: ${userData.username} (${userData.email})`);
      console.log(`  Password: ${userData.password}`);
    }

    console.log("\n✅ Test users created successfully!");
    console.log("\n📋 Test Accounts:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    testUsers.forEach((user) => {
      console.log(`\n👤 ${user.username}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Password: ${user.password}`);
    });
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  } catch (error) {
    console.error("Error seeding users:", error);
    process.exit(1);
  }
}

// Chạy script
if (require.main === module) {
  seedUsers();
}

module.exports = seedUsers;

