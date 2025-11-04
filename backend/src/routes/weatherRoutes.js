import express from "express";
import { getWeather } from "../utils/weather.js";

const router = express.Router();

router.get("/weather/:city", async (req, res) => {
  try {
    const { city } = req.params;
    const language = req.query.language || "en";

    if (!city)
      return res.status(400).json({ success: false, error: "City is required." });

    const weather = await getWeather(city);

    if (weather) res.json({ success: true, weather, language });
    else res.status(404).json({ success: false, error: "Weather info not available." });
  } catch (error) {
    console.error("Weather endpoint error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch weather." });
  }
});

export default router;
