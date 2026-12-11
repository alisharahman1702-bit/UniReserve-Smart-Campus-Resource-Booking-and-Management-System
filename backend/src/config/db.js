import mongoose from "mongoose";

// Connect to MongoDB using the connection string from .env
// We keep this in its own file so server.js stays clean and readable.
const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    await mongoose.connect(uri);
    console.log("✅ MongoDB connected:", uri);
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    // If the database is not reachable, there is no point running the API.
    process.exit(1);
  }
};

export default connectDB;
