import fs from "fs";
import { constants } from "../config/constants.js";
import mongoose from "mongoose";
import Memory from "../models/Memory.js";

export const saveMemory = async (
  sessionId,
  userQuery,
  aiResponse,
  type = "conversation",
  metadata = {},
  language = "english"
) => {
  try {
    const memoryData = {
      sessionId,
      userQuery,
      aiResponse,
      metadata,
      type,
      language,
      createdAt: new Date(),
    };

    // Save to DB if connected
    if (mongoose.connection.readyState === 1) {
      await Memory.create(memoryData);
    }

    // Also save to local JSON file
    const fileMemories = fs.existsSync(constants.MEMORY_FILE)
      ? JSON.parse(fs.readFileSync(constants.MEMORY_FILE, "utf8"))
      : [];
    fileMemories.push(memoryData);
    fs.writeFileSync(constants.MEMORY_FILE, JSON.stringify(fileMemories, null, 2));
  } catch (error) {
    console.error("Memory save error:", error.message);
  }
};

export const loadMemoryContext = async (sessionId, limit = 20) => {
  let context = [];

  try {
    if (mongoose.connection.readyState === 1) {
      const dbMemories = await Memory.find({ sessionId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
      context = dbMemories.reverse();
    }

    if (fs.existsSync(constants.MEMORY_FILE)) {
      const allMemory = JSON.parse(fs.readFileSync(constants.MEMORY_FILE, "utf8"));
      const localMemories = allMemory
        .filter((m) => m.sessionId === sessionId)
        .slice(-limit);
      context = [...context, ...localMemories];
    }
  } catch (error) {
    console.error("Memory load error:", error.message);
  }

  return context.map((m) => `User: ${m.userQuery}\nAI: ${m.aiResponse}`).join("\n");
};
