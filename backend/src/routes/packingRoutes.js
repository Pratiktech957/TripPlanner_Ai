import express from "express";
import { detectLanguage } from "../utils/language.js";
import { askGemini } from "../utils/geminiHelper.js";
import { saveMemory } from "../utils/memoryManager.js";

const router = express.Router();

router.post("/packing-list", async (req, res) => {
  try {
    const { destination, days, weather, activities, preferences, sessionId = "default_user", language } = req.body;

    if (!destination)
      return res.status(400).json({ success: false, error: "Destination is required." });

    const detectedLanguage = language || detectLanguage(destination) || "english";

    const packingPrompt = `I need an intelligent packing strategy for:
DESTINATION: ${destination}
DAYS: ${days}
WEATHER: ${weather}
ACTIVITIES: ${activities || "General sightseeing"}
PREFERENCES: ${preferences || "None"}`;

    const aiResponse = await askGemini(packingPrompt, { destination, days, weather, activities }, detectedLanguage);

    await saveMemory(sessionId, packingPrompt, aiResponse, "packing_list", { destination, days }, detectedLanguage);

    res.json({ success: true, aiResponse, language: detectedLanguage });
  } catch (error) {
    console.error("Packing list error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate packing list." });
  }
});

export default router;
