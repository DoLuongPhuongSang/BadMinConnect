const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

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

// Clean chat data
const cleanChatData = async () => {
  try {
    console.log("Starting chat data cleanup...");

    console.log("Counting messages before delete...");
    const messageCount = await Message.countDocuments();
    console.log(`Found ${messageCount} messages`);

    console.log("Counting conversations before delete...");
    const conversationCount = await Conversation.countDocuments();
    console.log(`Found ${conversationCount} conversations`);

    // Delete all messages
    console.log("Deleting messages...");
    const messageResult = await Message.deleteMany({});
    console.log(`Deleted ${messageResult.deletedCount} messages`);

    // Delete all conversations
    console.log("Deleting conversations...");
    const conversationResult = await Conversation.deleteMany({});
    console.log(`Deleted ${conversationResult.deletedCount} conversations`);

    console.log("Chat data cleanup completed");
  } catch (error) {
    console.error("Cleanup failed:", error);
    process.exit(1);
  }
};

// Main execution
const main = async () => {
  await connectDB();
  await cleanChatData();

  console.log("Cleanup script finished");
  process.exit(0);
};

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  cleanChatData,
};
