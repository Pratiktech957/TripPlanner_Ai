import fetch from "node-fetch";
import { config } from "../config/env.js";

export const findEmergencyServices = async (lat, lng, radius = 20000) => {
  try {
    const query = `
      [out:json];
      (
        node["amenity"="hospital"](around:${radius},${lat},${lng});
        node["amenity"="police"](around:${radius},${lat},${lng});
        node["amenity"="fire_station"](around:${radius},${lat},${lng});
      );
      out center;`;

    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: query,
    });

    const data = await response.json();
    return data.elements.map((el) => ({
      name: el.tags.name || "Unknown",
      type: el.tags.amenity,
      lat: el.lat,
      lng: el.lon,
    }));
  } catch (error) {
    console.error("Emergency service fetch error:", error.message);
    return [];
  }
};

export const calculateRoute = async (startLat, startLng, endLat, endLng) => {
  try {
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${config.OPENROUTE_API_KEY}&start=${startLng},${startLat}&end=${endLng},${endLat}`;

    const response = await fetch(url);
    const data = await response.json();

    return data.features?.[0]?.geometry?.coordinates || [];
  } catch (error) {
    console.error("Route calculation error:", error.message);
    return [];
  }
};
