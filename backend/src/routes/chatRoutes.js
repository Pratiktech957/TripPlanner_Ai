import express from "express";
import { detectLanguage } from "../utils/language.js";
import { askGemini } from "../utils/geminiHelper.js";
import { loadMemoryContext, saveMemory } from "../utils/memoryManager.js";

const router = express.Router();

router.post("/chat", async (req, res) => {
  try {
    const { message, sessionId = "default_user", language } = req.body;

    if (!message) return res.status(400).json({ success: false, error: "Message is required." });

    const detectedLanguage = language || detectLanguage(message) || "english";
    const memoryContext = await loadMemoryContext(sessionId, 10);

    const chatPrompt = `You are SmartTrip AI. User asks: ${message}`;

    const aiResponse = await askGemini(chatPrompt, { userMessage: message, memoryContext }, detectedLanguage);

    await saveMemory(sessionId, message, aiResponse, "chat", { messageType: "general_question" }, detectedLanguage);

    res.json({ success: true, aiResponse, language: detectedLanguage });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ success: false, error: error.message || "Chat failed." });
  }
});

export default router;
