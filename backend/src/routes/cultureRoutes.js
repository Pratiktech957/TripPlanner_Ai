import express from "express";
import { detectLanguage } from "../utils/language.js";
import { askGemini } from "../utils/geminiHelper.js";
import { saveMemory } from "../utils/memoryManager.js";

const router = express.Router();

router.post("/culture-safety", async (req, res) => {
  try {
    const { destination, travelStyle, sessionId = "default_user", language } = req.body;

    if (!destination)
      return res.status(400).json({ success: false, error: "Destination is required." });

    const detectedLanguage = language || detectLanguage(destination) || "english";

    const culturePrompt = `I need cultural and safety insights for ${destination}.
TRAVEL STYLE: ${travelStyle || "General tourism"}.`;

    const aiResponse = await askGemini(culturePrompt, { destination, travelStyle }, detectedLanguage);

    await saveMemory(sessionId, culturePrompt, aiResponse, "culture_safety", { destination }, detectedLanguage);

    res.json({ success: true, aiResponse, language: detectedLanguage });
  } catch (error) {
    console.error("Culture safety error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate culture & safety insights." });
  }
});

export default router;
