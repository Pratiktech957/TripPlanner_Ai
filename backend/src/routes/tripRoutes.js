import express from "express";
import { detectLanguage } from "../utils/language.js";
import { askGemini } from "../utils/geminiHelper.js";
import { getWeather } from "../utils/weather.js";
import { loadMemoryContext, saveMemory } from "../utils/memoryManager.js";
import UserProfile from "../models/UserProfile.js";
import mongoose from "mongoose";

const router = express.Router();

router.post("/plan-trip", async (req, res) => {
  try {
    const { destination, days, preferences, budget, travelStyle, travelers, sessionId = "default_user", language } = req.body;

    if (!destination || !days) {
      return res.status(400).json({ success: false, error: "Destination and duration are required." });
    }

    const detectedLanguage = language || detectLanguage(preferences || destination) || "english";

    const [weatherInfo, memoryContext] = await Promise.all([
      getWeather(destination),
      loadMemoryContext(sessionId)
    ]);

    let userProfile = null;
    if (mongoose.connection.readyState === 1) {
      userProfile = await UserProfile.findOne({ userId: sessionId });
      if (!userProfile) {
        userProfile = await UserProfile.create({
          userId: sessionId,
          preferences: {
            budgetRange: { min: 0, max: 0 },
            travelStyle: [],
            dietaryRestrictions: [],
            healthConcerns: [],
            interests: [],
            preferredLanguage: detectedLanguage
          }
        });
      }

      userProfile.trips.push({
        destination,
        duration: parseInt(days),
        budget: budget || 0,
        preferences: preferences ? [preferences] : [],
        dates: {
          start: new Date(),
          end: new Date(Date.now() + days * 24 * 60 * 60 * 1000)
        }
      });
      await userProfile.save();
    }

    const tripPrompt = `I need an exceptionally detailed travel plan for:
DESTINATION: ${destination}
DURATION: ${days} days
BUDGET: ${budget || "Flexible"}
TRAVEL STYLE: ${travelStyle || "Open"}
PREFERENCES: ${preferences || "None"}`;

    const aiResponse = await askGemini(tripPrompt, { userProfile, memoryContext, weatherInfo }, detectedLanguage);

    await saveMemory(sessionId, tripPrompt, aiResponse, "trip_plan", { destination, days, preferences, budget }, detectedLanguage);

    res.json({
      success: true,
      aiResponse,
      weather: weatherInfo,
      tripId: userProfile?.trips[userProfile.trips.length - 1]?._id || null,
      language: detectedLanguage
    });

  } catch (error) {
    console.error("Trip planning error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate trip plan." });
  }
});

export default router;
