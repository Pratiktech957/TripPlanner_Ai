import express from "express";
import { detectLanguage } from "../utils/language.js";
import { askGemini } from "../utils/geminiHelper.js";
import { saveMemory } from "../utils/memoryManager.js";
import Budget from "../models/Budget.js";
import mongoose from "mongoose";

const router = express.Router();

router.post("/budget-plan", async (req, res) => {
  try {
    const { destination, days, budget, travelers, currency = "USD", sessionId = "default_user", language } = req.body;

    if (!destination || !days)
      return res.status(400).json({ success: false, error: "Destination and duration are required." });

    const detectedLanguage = language || detectLanguage(destination) || "english";

    const budgetPrompt = `I need a sophisticated financial analysis for this trip:
DESTINATION: ${destination}
DURATION: ${days} days
BUDGET: ${budget || "Flexible"}
CURRENCY: ${currency}`;

    const aiResponse = await askGemini(budgetPrompt, { destination, days, budget, travelers, currency }, detectedLanguage);

    await saveMemory(sessionId, budgetPrompt, aiResponse, "budget_plan", { destination, days, budget }, detectedLanguage);

    if (mongoose.connection.readyState === 1 && budget) {
      await Budget.create({
        userId: sessionId,
        category: "total_budget",
        estimated: parseFloat(budget),
        currency,
        notes: `Budget for ${days} days in ${destination}`
      });
    }

    res.json({ success: true, aiResponse, language: detectedLanguage });
  } catch (error) {
    console.error("Budget planning error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate budget plan." });
  }
});

export default router;
