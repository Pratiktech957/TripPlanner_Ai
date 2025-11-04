import express from "express";
import { findEmergencyServices, calculateRoute } from "../utils/emergency.js";

const router = express.Router();

router.get("/emergency-services", async (req, res) => {
  try {
    const { lat, lng, radius = 20000 } = req.query;
    if (!lat || !lng) return res.status(400).json({ success: false, error: "Latitude and longitude are required." });

    const services = await findEmergencyServices(parseFloat(lat), parseFloat(lng), parseInt(radius));
    res.json({ success: true, services, userLocation: { lat, lng }, searchRadius: radius });
  } catch (error) {
    console.error("Emergency services error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post("/emergency-route", async (req, res) => {
  try {
    const { startLat, startLng, endLat, endLng } = req.body;
    if (!startLat || !startLng || !endLat || !endLng)
      return res.status(400).json({ success: false, error: "All coordinates are required." });

    const route = await calculateRoute(startLat, startLng, endLat, endLng);
    res.json({ success: true, route });
  } catch (error) {
    console.error("Emergency route error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
