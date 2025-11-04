import fetch from "node-fetch";
import { config } from "../config/env.js";
import { constants } from "../config/constants.js";

export const askGemini = async (prompt, context = {}, language = "english") => {
  try {
    const body = {
      contents: [
        {
          role: "user",
          parts: [{ text: `Language: ${language}\n\nContext: ${JSON.stringify(context)}\n\n${prompt}` }],
        },
      ],
    };

    const response = await fetch(
      `${constants.GEMINI_URL}?key=${config.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    if (!data || !data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.warn("⚠️ Gemini returned empty response:", data);
      return "Sorry, I couldn’t generate a response.";
    }

    return data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error("Gemini AI error:", error.message);
    return "AI service failed. Please try again later.";
  }
};
