import express from "express";
import { detectLanguage } from "../utils/language.js";
import { askGemini } from "../utils/geminiHelper.js";
import { saveMemory } from "../utils/memoryManager.js";

const router = express.Router();

router.get("/emergency/:destination?", async (req, res) => {
  try {
    const { destination } = req.params;
    const sessionId = req.query.sessionId || "default_user";
    const language = req.query.language || "english";

    const detectedLanguage = language || (destination ? detectLanguage(destination) : "english");

    const emergencyPrompt = `Provide a complete emergency preparedness guide for ${destination || "international travel"}.
Include health, police, document loss, and safety protocols.`;

    const aiResponse = await askGemini(emergencyPrompt, { destination }, detectedLanguage);

    await saveMemory(sessionId, emergencyPrompt, aiResponse, "emergency_guide", { destination }, detectedLanguage);

    res.json({ success: true, aiResponse, language: detectedLanguage });
  } catch (error) {
    console.error("Emergency guide error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate emergency guide." });
  }
});

export default router;
