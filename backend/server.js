import app from "./src/app.js";
import mongoose from "mongoose";
import { connectDB } from "./src/config/db.js";
import { config } from "./src/config/env.js";

connectDB(); // Connect MongoDB

const server = app.listen(config.PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║       🚀 SmartTrip AI Server Running!                  ║
╠════════════════════════════════════════════════════════╣
║  📍 Port: ${config.PORT}                                ║
║  🌐 URL: http://localhost:${config.PORT}               ║
║  📊 MongoDB: ${mongoose.connection.readyState === 1 ? "✅ Connected" : "⚠️ Disconnected"}     ║
║  🤖 Gemini AI: ${config.GEMINI_API_KEY ? "✅ Configured" : "❌ Not Configured"}             ║
║  ☁️ Weather API: ${config.WEATHER_API_KEY ? "✅ Configured" : "❌ Not Configured"}           ║
║  🗺️ Routing API: ${config.OPENROUTE_API_KEY ? "✅ Configured" : "❌ Not Configured"}         ║
╠════════════════════════════════════════════════════════╣
║  🆕 Enhanced Features:                                 ║
║  • 💬 Smart AI Assistant (Chatbot)                    ║
║  • 📜 Memory & Profile Data Persistence               ║
║  • 🌐 Multilingual AI Support (Auto-detect)           ║
║  • 🎤 Speech Recognition & Synthesis                  ║
║  • 🚨 Real-time Emergency Locator                     ║
║  • 🗺️ Interactive Maps with Routing                   ║
║  • 💾 Language-specific Memory Storage                ║
╚════════════════════════════════════════════════════════╝
  `);
});

// ====== Graceful Shutdown ======
process.on("SIGINT", async () => {
  console.log("\n🛑 SIGINT received — closing server...");
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
    console.log("✅ MongoDB connection closed.");
  }
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("🛑 SIGTERM received — shutting down gracefully...");
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
    console.log("✅ MongoDB connection closed.");
  }
  process.exit(0);
});

export default server;
