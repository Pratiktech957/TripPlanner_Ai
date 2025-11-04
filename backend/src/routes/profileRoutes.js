import express from "express";
import mongoose from "mongoose";
import UserProfile from "../models/UserProfile.js";

const router = express.Router();

// GET user profile
router.get("/profile", async (req, res) => {
  try {
    const sessionId = req.query.sessionId || "default_user";

    if (mongoose.connection.readyState !== 1) {
      const sampleProfile = {
        userId: sessionId,
        trips: [
          {
            destination: "Tokyo",
            duration: 7,
            budget: 3000,
            preferences: ["Sushi", "Temples", "Anime culture"],
            dates: { start: new Date("2024-03-15"), end: new Date("2024-03-22") },
            notes: "Amazing cultural experience",
            createdAt: new Date("2024-03-15")
          }
        ],
        preferences: {
          budgetRange: { min: 1000, max: 5000 },
          travelStyle: ["Cultural", "Adventure"],
          dietaryRestrictions: ["Vegetarian"],
          healthConcerns: [],
          interests: ["Food", "History", "Photography"],
          preferredLanguage: "english"
        },
        emergencyContacts: [
          { name: "Emergency Contact", phone: "+1-555-0123", relationship: "Family" }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      return res.json({ success: true, profile: sampleProfile });
    }

    let profile = await UserProfile.findOne({ userId: sessionId }).lean();

    if (!profile) {
      profile = {
        userId: sessionId,
        trips: [],
        preferences: {
          budgetRange: { min: 0, max: 0 },
          travelStyle: [],
          dietaryRestrictions: [],
          healthConcerns: [],
          interests: [],
          preferredLanguage: "english"
        },
        emergencyContacts: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      await UserProfile.create(profile);
    }

    res.json({ success: true, profile });
  } catch (error) {
    console.error("Profile fetch error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch profile." });
  }
});

// POST (update) profile
router.post("/profile", async (req, res) => {
  try {
    const { sessionId = "default_user", preferences, emergencyContacts, language } = req.body;

    if (mongoose.connection.readyState !== 1)
      return res.status(503).json({ success: false, error: "Profile feature requires DB connection." });

    let profile = await UserProfile.findOne({ userId: sessionId });

    if (profile) {
      if (preferences) profile.preferences = { ...profile.preferences, ...preferences };
      if (emergencyContacts) profile.emergencyContacts = emergencyContacts;
      if (language) profile.preferences.preferredLanguage = language;
      profile.updatedAt = new Date();
      await profile.save();
    } else {
      profile = await UserProfile.create({
        userId: sessionId,
        preferences: { ...preferences, preferredLanguage: language || "english" },
        emergencyContacts: emergencyContacts || []
      });
    }

    res.json({ success: true, profile });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ success: false, error: "Failed to update profile." });
  }
});

export default router;
