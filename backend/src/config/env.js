import dotenv from "dotenv";
dotenv.config();

export const config = {
  PORT: process.env.PORT || 5000,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  WEATHER_API_KEY: process.env.WEATHER_API_KEY,
  MONGO_URI: process.env.MONGO_URI,
  OPENROUTE_API_KEY: process.env.OPENROUTE_API_KEY,
  NODE_ENV: process.env.NODE_ENV || "development"
};
