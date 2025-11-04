import fetch from "node-fetch";
import { config } from "../config/env.js";

export const getWeather = async (city) => {
  try {
    if (!config.WEATHER_API_KEY)
      throw new Error("Missing WEATHER_API_KEY in .env");

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      city
    )}&appid=${config.WEATHER_API_KEY}&units=metric`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.cod !== 200) throw new Error(data.message);

    return {
      temperature: `${data.main.temp}°C`,
      condition: data.weather[0].description,
      humidity: `${data.main.humidity}%`,
      wind: `${data.wind.speed} m/s`,
      icon: data.weather[0].icon,
    };
  } catch (error) {
    console.error("Weather API error:", error.message);
    return null;
  }
};
