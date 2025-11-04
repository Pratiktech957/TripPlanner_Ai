import express from "express";
import { detectLanguage } from "../utils/language.js";
import { askGemini } from "../utils/geminiHelper.js";
import { saveMemory } from "../utils/memoryManager.js";

const router = express.Router();

router.post("/daily-itinerary", async (req, res) => {
  try {
    const { destination, day, interests, pace, sessionId = "default_user", language } = req.body;

    if (!destination)
      return res.status(400).json({ success: false, error: "Destination is required." });

    const detectedLanguage = language || detectLanguage(destination) || "english";

    const itineraryPrompt = `I need a detailed day plan for ${destination}.
DAY: ${day || "1"}
INTERESTS: ${interests || "General"}
PACE: ${pace || "Moderate"}`;

    const aiResponse = await askGemini(itineraryPrompt, { destination, day, interests }, detectedLanguage);

    await saveMemory(sessionId, itineraryPrompt, aiResponse, "daily_itinerary", { destination, day }, detectedLanguage);

    res.json({ success: true, aiResponse, language: detectedLanguage });
  } catch (error) {
    console.error("Itinerary generation error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate itinerary." });
  }
});

export default router;
