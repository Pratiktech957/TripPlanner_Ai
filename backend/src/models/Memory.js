import mongoose from "mongoose";

const memorySchema = new mongoose.Schema({
  sessionId: { type: String, required: true, index: true },
  userQuery: String,
  aiResponse: String,
  metadata: { type: Object, default: {} },
  type: { type: String, default: "conversation" },
  language: { type: String, default: "english" },
  createdAt: { type: Date, default: Date.now, index: true }
});

const Memory = mongoose.models.Memory || mongoose.model("Memory", memorySchema);

export default Memory;
