import express from "express";
import { detectLanguage } from "../utils/language.js";
import { askGemini } from "../utils/geminiHelper.js";
import { saveMemory } from "../utils/memoryManager.js";

const router = express.Router();

router.post("/health-food", async (req, res) => {
  try {
    const { destination, dietaryRestrictions, healthConcerns, sessionId = "default_user", language } = req.body;

    if (!destination)
      return res.status(400).json({ success: false, error: "Destination is required." });

    const detectedLanguage = language || detectLanguage(destination) || "english";

    const healthPrompt = `Provide comprehensive health and food guidance for:
DESTINATION: ${destination}
DIETARY: ${dietaryRestrictions || "None"}
HEALTH CONCERNS: ${healthConcerns || "General"}`;

    const aiResponse = await askGemini(healthPrompt, { destination, dietaryRestrictions, healthConcerns }, detectedLanguage);

    await saveMemory(sessionId, healthPrompt, aiResponse, "health_food", { destination }, detectedLanguage);

    res.json({ success: true, aiResponse, language: detectedLanguage });
  } catch (error) {
    console.error("Health-food error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate health guidance." });
  }
});

export default router;
