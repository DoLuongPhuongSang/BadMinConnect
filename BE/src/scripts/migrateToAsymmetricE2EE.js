const mongoose = require("mongoose");
const User = require("../models/User");
const Conversation = require("../models/Conversation");
const {
  generateKeyPair,
  encryptAESKeyWithRSA,
  decryptWithServerKey,
} = require("../utils/crypto");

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

// Migration script
const migrateToAsymmetricE2EE = async () => {
  try {
    console.log("Starting migration to asymmetric E2EE...");

    // Find users without RSA key pairs
    const usersWithoutKeys = await User.find({
      $or: [
        { publicKey: { $exists: false } },
        { privateKey: { $exists: false } },
        { publicKey: null },
        { privateKey: null },
        { publicKey: "" },
        { privateKey: "" },
      ],
    });

    console.log(`Found ${usersWithoutKeys.length} users needing key pairs`);

    let successCount = 0;
    let errorCount = 0;

    for (const user of usersWithoutKeys) {
      try {
        console.log(`Generating keys for user: ${user.username} (${user._id})`);

        // Generate RSA key pair
        const { publicKey, privateKey } = generateKeyPair();

        // Update user with new keys
        await User.findByIdAndUpdate(user._id, {
          publicKey,
          privateKey,
        });

        successCount++;
        console.log(` Keys generated for user: ${user.username}`);
      } catch (error) {
        console.error(
          ` Failed to generate keys for user ${user.username} (${user._id}):`,
          error,
        );
        errorCount++;
      }
    }

    console.log("Migration completed:");
    console.log(`   Success: ${successCount} users`);
    console.log(`   Errors: ${errorCount} users`);
  } catch (error) {
    console.error(" Migration failed:", error);
    process.exit(1);
  }
};

// Migrate conversation keys
const migrateConversationKeys = async () => {
  try {
    console.log("Starting conversation keys migration...");

    const conversations = await Conversation.find({
      serverEncryptedConversationKey: { $exists: true, $ne: null },
    });

    console.log(`Found ${conversations.length} conversations with server keys`);

    let successCount = 0;
    let errorCount = 0;

    for (const conversation of conversations) {
      try {
        console.log(`Migrating conversation: ${conversation._id}`);

        // Decrypt the server key to get the conversation key
        const conversationKey = decryptWithServerKey(
          conversation.serverEncryptedConversationKey,
        );

        // Get all participants with public keys
        const participants = await User.find({
          _id: { $in: conversation.participants },
        }).select("_id publicKey");

        // Clear existing encrypted keys
        conversation.encryptedConversationKeys = new Map();

        // Encrypt for each participant with public key
        for (const participant of participants) {
          if (participant.publicKey) {
            try {
              const encryptedKey = encryptAESKeyWithRSA(
                conversationKey,
                participant.publicKey,
              );
              conversation.encryptedConversationKeys.set(
                participant._id.toString(),
                encryptedKey,
              );
            } catch (error) {
              console.error(
                `Failed to encrypt key for user ${participant._id}:`,
                error,
              );
            }
          }
        }

        conversation.conversationKeyVersion = 1;
        await conversation.save();

        successCount++;
        console.log(` Migrated conversation: ${conversation._id}`);
      } catch (error) {
        console.error(
          ` Failed to migrate conversation ${conversation._id}:`,
          error,
        );
        errorCount++;
      }
    }

    console.log("Conversation keys migration completed:");
    console.log(`   Success: ${successCount} conversations`);
    console.log(`   Errors: ${errorCount} conversations`);
  } catch (error) {
    console.error(" Conversation keys migration failed:", error);
  }
};

// Clean up old E2EE fields from conversations (optional)
const cleanupOldE2EEFields = async () => {
  try {
    const Conversation = require("../models/Conversation");

    console.log("Cleaning up old E2EE fields from conversations...");

    const result = await Conversation.updateMany(
      {},
      {
        $unset: {
          encryptedKeys: 1,
          e2eeEnabled: 1,
        },
      },
    );

    console.log(` Cleaned up ${result.modifiedCount} conversations`);
  } catch (error) {
    console.error(" Failed to cleanup old E2EE fields:", error);
  }
};

// Main execution
const main = async () => {
  await connectDB();
  await migrateToAsymmetricE2EE();
  await migrateConversationKeys();
  await cleanupOldE2EEFields();

  console.log("Migration script finished");
  process.exit(0);
};

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  migrateToAsymmetricE2EE,
  migrateConversationKeys,
  cleanupOldE2EEFields,
};
