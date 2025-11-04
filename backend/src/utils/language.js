export const detectLanguage = (text = "") => {
  if (!text || typeof text !== "string") return "english";

  const patterns = {
    hindi: /[\u0900-\u097F]/,
    spanish: /[áéíóúñ¿¡]/i,
    french: /[àâçéèêëîïôûùüÿœæ]/i,
    chinese: /[\u4E00-\u9FFF]/,
  };

  for (const [lang, pattern] of Object.entries(patterns)) {
    if (pattern.test(text)) return lang;
  }

  return "english";
};
