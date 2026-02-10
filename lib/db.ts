import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/redsoil";

export async function connectDB() {
  if (mongoose.connection.readyState >= 1) {
    console.log("MongoDB already connected");
    return;
  }
  
  try {
    console.log("Connecting to MongoDB:", MONGODB_URI);
    await mongoose.connect(MONGODB_URI, {
      socketTimeoutMS: 45000, // 45 second socket timeout
      serverSelectionTimeoutMS: 10000, // 10 second server selection timeout
      connectTimeoutMS: 10000, // 10 second connection timeout
      maxPoolSize: 10,
      minPoolSize: 2,
      bufferCommands: false, // Prevent command buffering
    });
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw new Error("Failed to connect to MongoDB");
  }
}
