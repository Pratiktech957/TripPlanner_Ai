import express from "express";
import { detectLanguage } from "../utils/language.js";

const router = express.Router();

router.post("/detect-language", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text)
      return res.status(400).json({ success: false, error: "Text is required for detection." });

    const detectedLanguage = detectLanguage(text);
    res.json({ success: true, language: detectedLanguage, confidence: "high" });
  } catch (error) {
    console.error("Language detection error:", error);
    res.status(500).json({ success: false, error: "Language detection failed." });
  }
});

export default router;
