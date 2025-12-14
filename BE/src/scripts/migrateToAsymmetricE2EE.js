const mongoose = require("mongoose");
const User = require("../models/User");
const { generateKeyPair } = require("../utils/crypto");

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/yourdb");
    console.log("✅ MongoDB connected");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
};

// Migration script
const migrateToAsymmetricE2EE = async () => {
  try {
    console.log("🚀 Starting migration to asymmetric E2EE...");

    // Find users without RSA key pairs
    const usersWithoutKeys = await User.find({
      $or: [
        { publicKey: { $exists: false } },
        { privateKey: { $exists: false } },
        { publicKey: null },
        { privateKey: null },
        { publicKey: "" },
        { privateKey: "" }
      ]
    });

    console.log(`📊 Found ${usersWithoutKeys.length} users needing key pairs`);

    let successCount = 0;
    let errorCount = 0;

    for (const user of usersWithoutKeys) {
      try {
        console.log(`🔑 Generating keys for user: ${user.username} (${user._id})`);

        // Generate RSA key pair
        const { publicKey, privateKey } = generateKeyPair();

        // Update user with new keys
        await User.findByIdAndUpdate(user._id, {
          publicKey,
          privateKey
        });

        successCount++;
        console.log(`✅ Keys generated for user: ${user.username}`);

      } catch (error) {
        console.error(`❌ Failed to generate keys for user ${user.username} (${user._id}):`, error);
        errorCount++;
      }
    }

    console.log("📈 Migration completed:");
    console.log(`   ✅ Success: ${successCount} users`);
    console.log(`   ❌ Errors: ${errorCount} users`);
    console.log("🎉 Asymmetric E2EE migration completed!");

  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
};

// Clean up old E2EE fields from conversations (optional)
const cleanupOldE2EEFields = async () => {
  try {
    const Conversation = require("../models/Conversation");

    console.log("🧹 Cleaning up old E2EE fields from conversations...");

    const result = await Conversation.updateMany(
      {},
      {
        $unset: {
          encryptedKeys: 1,
          e2eeEnabled: 1
        }
      }
    );

    console.log(`✅ Cleaned up ${result.modifiedCount} conversations`);

  } catch (error) {
    console.error("❌ Failed to cleanup old E2EE fields:", error);
  }
};

// Main execution
const main = async () => {
  await connectDB();
  await migrateToAsymmetricE2EE();
  await cleanupOldE2EEFields();

  console.log("🏁 Migration script finished");
  process.exit(0);
};

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  migrateToAsymmetricE2EE,
  cleanupOldE2EEFields
};
