import express from "express";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Memory from "../models/Memory.js";
import { constants } from "../config/constants.js";

const router = express.Router();

router.get("/memory", async (req, res) => {
  try {
    const sessionId = req.query.sessionId || "default_user";
    const limit = parseInt(req.query.limit) || 50;
    const language = req.query.language;

    const memories = [];

    if (mongoose.connection.readyState === 1) {
      const query = { sessionId };
      if (language) query.language = language;

      const dbMemories = await Memory.find(query).sort({ createdAt: -1 }).limit(limit).lean();
      memories.push(...dbMemories);
    }

    if (fs.existsSync(constants.MEMORY_FILE)) {
      try {
        const fileContent = fs.readFileSync(constants.MEMORY_FILE, "utf8");
        const allMemory = JSON.parse(fileContent);
        let localMemories = allMemory.filter(m => m.sessionId === sessionId);
        if (language) localMemories = localMemories.filter(m => m.language === language);
        localMemories = localMemories.slice(-limit);
        memories.push(...localMemories);
      } catch (err) {
        console.error("Error reading memory file:", err.message);
      }
    }

    const uniqueMemories = Array.from(
      new Map(memories.map(m => [m.createdAt?.toString(), m])).values()
    )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);

    res.json({ success: true, memories: uniqueMemories, total: uniqueMemories.length });
  } catch (error) {
    console.error("Memory fetch error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch memories." });
  }
});

export default router;
