const mongoose = require('mongoose');

/**
 * Connects to MongoDB using Mongoose.
 * Throws if connection fails so startup errors are surfaced clearly.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/jprocks';

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 6000,
  });

  console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

module.exports = connectDB;
