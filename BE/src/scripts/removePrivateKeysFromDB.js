const mongoose = require('mongoose');
const User = require('../models/User');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

async function removePrivateKeys() {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoUri) {
      console.error('Error: MONGODB_URI not found in .env file');
      console.log('Please create BE/.env file with your MongoDB connection string');
      console.log('Example: MONGODB_URI=mongodb://localhost:27017/badminconnect');
      process.exit(1);
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    const usersWithPrivateKey = await User.find({ privateKey: { $ne: null } }).select('+privateKey');
    console.log(`Found ${usersWithPrivateKey.length} users with privateKey in DB`);

    const result = await User.updateMany(
      { privateKey: { $ne: null } },
      { $unset: { privateKey: '', userKey: '' } }
    );

    console.log(`Removed privateKey from ${result.modifiedCount} users`);
    console.log('Also removed old userKey field (AES) if existed');

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    console.log('\nSecurity fix complete!');
    console.log('Private keys are now only stored on user devices (SQLite encrypted)');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

removePrivateKeys();
