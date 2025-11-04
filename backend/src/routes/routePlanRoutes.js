import express from "express";
import { detectLanguage } from "../utils/language.js";
import { askGemini } from "../utils/geminiHelper.js";
import { saveMemory } from "../utils/memoryManager.js";

const router = express.Router();

router.post("/route-plan", async (req, res) => {
  try {
    const { from, to, mode, preferences, sessionId = "default_user", language } = req.body;

    if (!from || !to)
      return res.status(400).json({ success: false, error: "Origin and destination are required." });

    const detectedLanguage = language || detectLanguage(from + to) || "english";

    const routePrompt = `I need a detailed route plan from ${from} to ${to}.
TRANSPORT MODE: ${mode || "Any"}
PREFERENCES: ${preferences || "Flexible"}.`;

    const aiResponse = await askGemini(routePrompt, { from, to, mode }, detectedLanguage);

    await saveMemory(sessionId, routePrompt, aiResponse, "route_plan", { from, to }, detectedLanguage);

    res.json({ success: true, aiResponse, language: detectedLanguage });
  } catch (error) {
    console.error("Route planning error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate route plan." });
  }
});

export default router;
