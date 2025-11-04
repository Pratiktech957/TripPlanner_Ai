import mongoose from "mongoose";
import { config } from "./env.js";

export const connectDB = async () => {
  try {
    if (!config.MONGO_URI) {
      console.warn("⚠️  MONGO_URI not found. Running without MongoDB.");
      return;
    }

    await mongoose.connect(config.MONGO_URI);
    console.log("✅ MongoDB connected successfully");
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    console.log("⚠️  Continuing with file-based storage only");
  }
};
