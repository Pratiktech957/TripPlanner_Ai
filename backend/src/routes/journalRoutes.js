import express from "express";
import mongoose from "mongoose";
import Journal from "../models/Journal.js";

const router = express.Router();

router.post("/journal", async (req, res) => {
  try {
    const { userId = "default_user", tripId, title, content, location, mood, tags, language = "english" } = req.body;

    if (!title || !content)
      return res.status(400).json({ success: false, error: "Title and content are required." });

    if (mongoose.connection.readyState !== 1)
      return res.status(503).json({ success: false, error: "Database not connected." });

    const journalEntry = await Journal.create({
      userId,
      tripId,
      title,
      content,
      location,
      mood,
      tags: tags || [],
      language,
      date: new Date()
    });

    res.json({ success: true, journalEntry });
  } catch (error) {
    console.error("Journal save error:", error);
    res.status(500).json({ success: false, error: "Failed to save journal entry." });
  }
});

router.get("/journal/:tripId", async (req, res) => {
  try {
    const { tripId } = req.params;
    const language = req.query.language;

    if (mongoose.connection.readyState !== 1)
      return res.status(503).json({ success: false, error: "Database not connected." });

    const query = { tripId };
    if (language) query.language = language;

    const entries = await Journal.find(query).sort({ date: 1 }).lean();

    res.json({ success: true, entries });
  } catch (error) {
    console.error("Journal fetch error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch journal entries." });
  }
});

export default router;
