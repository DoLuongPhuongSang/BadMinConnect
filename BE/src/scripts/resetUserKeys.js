const mongoose = require("mongoose");
const User = require("../models/User");

// Load environment variables
require("dotenv").config();

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/yourdb",
    );
    console.log(" MongoDB connected");
  } catch (error) {
    console.error(" MongoDB connection error:", error);
    process.exit(1);
  }
};

// Reset keys for old users
const resetUserKeys = async () => {
  try {
    console.log("Starting user keys reset...");

    // Find users with old keys (you can specify by email or id)
    const usersToReset = await User.find({
      email: "nhanjunioi@gmail.com",
    });

    console.log(`Found ${usersToReset.length} users to reset keys`);

    for (const user of usersToReset) {
      console.log(`Resetting keys for user: ${user.username} (${user._id})`);

      // Clear public and private keys
      user.publicKey = null;
      user.privateKey = null;

      await user.save();
      console.log(` Keys reset for user: ${user.username}`);
    }

    console.log("User keys reset completed");
  } catch (error) {
    console.error(" Reset failed:", error);
    process.exit(1);
  }
};

// Main execution
const main = async () => {
  await connectDB();
  await resetUserKeys();

  console.log("Reset script finished");
  process.exit(0);
};

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  resetUserKeys,
};
