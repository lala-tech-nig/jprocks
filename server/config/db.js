const mongoose = require('mongoose');

/**
 * Connects to MongoDB using Mongoose.
 * Throws if connection fails so startup errors are surfaced clearly.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/jprocks';

  if (process.env.NODE_ENV === 'production' && !process.env.MONGO_URI) {
    throw new Error(
      'MONGO_URI environment variable is not set in production. Add MONGO_URI (MongoDB Atlas connection string) in your Render Environment Variables.'
    );
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
  });

  console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

module.exports = connectDB;
