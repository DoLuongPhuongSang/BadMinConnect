const mongoose = require("mongoose");
const User = require("../models/User");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const { generateKeyPair, encryptMessageAsymmetric, decryptMessageAsymmetric } = require("../utils/crypto");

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

// Test RSA key generation
const testKeyGeneration = () => {
  console.log("🧪 Testing RSA key generation...");

  try {
    const { publicKey, privateKey } = generateKeyPair();

    if (!publicKey || !privateKey) {
      throw new Error("Keys are empty");
    }

    if (!publicKey.includes("BEGIN PUBLIC KEY") || !privateKey.includes("BEGIN PRIVATE KEY")) {
      throw new Error("Invalid PEM format");
    }

    console.log("✅ Key generation test passed");
    return { publicKey, privateKey };
  } catch (error) {
    console.error("❌ Key generation test failed:", error);
    throw error;
  }
};

// Test encryption/decryption
const testEncryptionDecryption = (publicKey, privateKey) => {
  console.log("🧪 Testing encryption/decryption...");

  try {
    const testMessage = "Hello, this is a test message for E2EE!";

    // Encrypt with public key
    const encrypted = encryptMessageAsymmetric(testMessage, publicKey);
    console.log("   Encrypted message length:", encrypted.length);

    // Decrypt with private key
    const decrypted = decryptMessageAsymmetric(encrypted, privateKey);

    if (decrypted !== testMessage) {
      throw new Error(`Decryption failed: expected "${testMessage}", got "${decrypted}"`);
    }

    console.log("✅ Encryption/decryption test passed");
  } catch (error) {
    console.error("❌ Encryption/decryption test failed:", error);
    throw error;
  }
};

// Test user key storage
const testUserKeyStorage = async (publicKey, privateKey) => {
  console.log("🧪 Testing user key storage...");

  try {
    // Create test user
    const testUser = new User({
      username: `testuser_${Date.now()}`,
      email: `test${Date.now()}@example.com`,
      password: "testpassword",
      phone: "0123456789",
      dateOfBirth: new Date("1990-01-01"),
      gender: "Nam",
      publicKey,
      privateKey,
    });

    await testUser.save();
    console.log("✅ User created with keys");

    // Retrieve user and verify keys
    const retrievedUser = await User.findById(testUser._id);
    if (!retrievedUser.publicKey || !retrievedUser.privateKey) {
      throw new Error("Keys not stored properly");
    }

    console.log("✅ User key storage test passed");

    // Cleanup
    await User.findByIdAndDelete(testUser._id);
    console.log("✅ Test user cleaned up");

    return retrievedUser;
  } catch (error) {
    console.error("❌ User key storage test failed:", error);
    throw error;
  }
};

// Test conversation creation (should work without E2EE fields)
const testConversationCreation = async (user1, user2) => {
  console.log("🧪 Testing conversation creation...");

  try {
    const conversation = new Conversation({
      type: "personal",
      participants: [user1._id, user2._id],
      name: "Test Conversation",
    });

    await conversation.save();
    console.log("✅ Conversation created without E2EE fields");

    // Verify no E2EE fields exist
    if (conversation.encryptedKeys || conversation.e2eeEnabled !== undefined) {
      throw new Error("Old E2EE fields still present");
    }

    console.log("✅ Conversation creation test passed");
    return conversation;
  } catch (error) {
    console.error("❌ Conversation creation test failed:", error);
    throw error;
  }
};

// Test message encryption per recipient
const testMessageEncryption = async (conversation, user1, user2) => {
  console.log("🧪 Testing message encryption per recipient...");

  try {
    // Simulate what happens in socket handler
    const recipients = await User.find({
      _id: { $in: conversation.participants }
    }).select('publicKey');

    const messageContent = "Test message for asymmetric encryption";

    // Encrypt for each recipient
    const encryptedContent = recipients.map(recipient => ({
      recipientId: recipient._id,
      content: encryptMessageAsymmetric(messageContent, recipient.publicKey)
    }));

    console.log(`✅ Message encrypted for ${encryptedContent.length} recipients`);

    // Create message
    const message = new Message({
      conversationId: conversation._id,
      sender: user1._id,
      encryptedContent,
      type: "text",
      readBy: [{ user: user1._id }],
    });

    await message.save();
    console.log("✅ Message created with encrypted content per recipient");

    // Verify message structure
    if (!message.encryptedContent || !Array.isArray(message.encryptedContent)) {
      throw new Error("Message encryptedContent structure is incorrect");
    }

    // Test decryption for each recipient
    for (const recipient of recipients) {
      const recipientEncryptedContent = message.encryptedContent.find(
        ec => ec.recipientId.toString() === recipient._id.toString()
      );

      if (!recipientEncryptedContent) {
        throw new Error(`No encrypted content found for recipient ${recipient._id}`);
      }

      // For testing, we'll use the same private key (since we're using test keys)
      // In real scenario, each user would have their own private key
      const decrypted = decryptMessageAsymmetric(
        recipientEncryptedContent.content,
        recipient._id.toString() === user1._id.toString() ? user1.privateKey : user2.privateKey
      );

      if (decrypted !== messageContent) {
        throw new Error("Message decryption failed for recipient");
      }
    }

    console.log("✅ Message encryption/decryption test passed");
    return message;
  } catch (error) {
    console.error("❌ Message encryption test failed:", error);
    throw error;
  }
};

// Main test execution
const runTests = async () => {
  try {
    console.log("🚀 Starting Asymmetric E2EE Tests...\n");

    // Test key generation
    const { publicKey, privateKey } = testKeyGeneration();
    console.log("");

    // Test encryption/decryption
    testEncryptionDecryption(publicKey, privateKey);
    console.log("");

    // Connect to DB for further tests
    await connectDB();

    // Test user key storage
    const user1 = await testUserKeyStorage(publicKey, privateKey);
    const user2 = await testUserKeyStorage(publicKey, privateKey); // Same keys for testing
    console.log("");

    // Test conversation creation
    const conversation = await testConversationCreation(user1, user2);
    console.log("");

    // Test message encryption
    const message = await testMessageEncryption(conversation, user1, user2);
    console.log("");

    // Cleanup
    await Message.findByIdAndDelete(message._id);
    await Conversation.findByIdAndDelete(conversation._id);
    await User.findByIdAndDelete(user1._id);
    await User.findByIdAndDelete(user2._id);

    console.log("🎉 All Asymmetric E2EE tests passed!");

  } catch (error) {
    console.error("❌ Test suite failed:", error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log("🏁 Test script finished");
    process.exit(0);
  }
};

// Run tests if called directly
if (require.main === module) {
  runTests();
}

module.exports = { runTests };
