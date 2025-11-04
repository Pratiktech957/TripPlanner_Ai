/* ==========================================================
   🌍 SmartTrip AI - Constants & Config
   Author: Rabinarayan Das
   Version: 1.0.0
   Description: Centralized app configuration constants.
   ========================================================== */

export const APP_NAME = "SmartTrip AI 🌍";
export const APP_VERSION = "v2.5.1";
export const DEVELOPER = "Rabinarayan Das";
export const COPYRIGHT = `© ${new Date().getFullYear()} SmartTrip AI. All rights reserved.`;

// ================== API CONFIG ==================
export const API_CONFIG = {
  BASE_URL: window.location.origin, // Auto-detect backend URL
  TIMEOUT: 15000, // 15 seconds
  RETRY_ATTEMPTS: 3,
  HEADERS: {
    "Content-Type": "application/json",
    "X-App-Version": APP_VERSION,
  },
};

// ================== FEATURE TOGGLES ==================
export const FEATURES = {
  ENABLE_CHATBOT: true,
  ENABLE_SPEECH_RECOGNITION: true,
  ENABLE_SMART_PACKING: true,
  ENABLE_WEATHER_WIDGET: true,
  ENABLE_ANALYTICS: false, // Disabled for dev
  DEBUG_MODE: true,
};

// ================== AI MODELS ==================
export const AI_MODELS = {
  TRAVEL_PLANNER: "Gemini-1.5-Pro",
  CHAT_ASSISTANT: "Gemini-Flash",
  LANGUAGE_DETECTOR: "LangChain-Auto",
  SENTIMENT_ANALYZER: "BERT-mini",
};

// ================== THEME SETTINGS ==================
export const THEME = {
  PRIMARY_COLOR: "#ff6b9d",
  SECONDARY_COLOR: "#c084fc",
  DARK_MODE: true,
  FONT_FAMILY: "'Poppins', sans-serif",
};

// ================== FUN MESSAGES ==================
export const FUN_QUOTES = [
  "✈️ The world is too big to stay in one place.",
  "🌏 Adventure awaits, let’s go explore!",
  "🚀 Powered by caffeine and clean code.",
  "💻 Code. Deploy. Travel. Repeat.",
  "🎒 Not all those who wander are lost.",
];

// Random quote function
export const getRandomQuote = () => {
  const randomIndex = Math.floor(Math.random() * FUN_QUOTES.length);
  return FUN_QUOTES[randomIndex];
};

// ================== LOGGING HELPER ==================
export function logAppInfo() {
  console.log(
    `%c ${APP_NAME} %c${APP_VERSION}`,
    "background: linear-gradient(135deg, #ff6b9d, #c084fc); color: white; padding: 6px 10px; border-radius: 4px;",
    "color: #a1a1aa;"
  );
  console.log(`👨‍💻 Developed by: ${DEVELOPER}`);
  console.log(`🧠 AI Models Loaded:`, AI_MODELS);
  console.log(`⚙️ Features Enabled:`, FEATURES);
  console.log(`💬 Quote: ${getRandomQuote()}`);
}
