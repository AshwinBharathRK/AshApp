import { GoogleGenAI } from "@google/genai";
import { resizeImage } from "../utils/fileHelpers";

let ai: GoogleGenAI | null = null;

// Initialize only if key exists
if (process.env.API_KEY) {
  ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export const analyzeImage = async (file: File): Promise<{ comment: string; verdict: 'KEEP' | 'DELETE' | 'UNCERTAIN' }> => {
  if (!ai) {
    return { comment: "AI unavailable (No Key)", verdict: 'UNCERTAIN' };
  }

  try {
    const base64Data = await resizeImage(file);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Data
            }
          },
          {
            text: `You are a ruthless, sassy Gen Z photo editor. Analyze this image for a cleanup app.
            
            Return a JSON object with:
            1. "verdict": "KEEP" (if high quality, artistic, clear smile) or "DELETE" (if blurry, duplicate, bad lighting, screenshot of text, boring).
            2. "comment": A savage, funny, or complimentary remark (MAX 6 WORDS). Be direct.`
          }
        ]
      },
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response text");
    
    const result = JSON.parse(text);
    return {
      comment: result.comment || "No comment.",
      verdict: (['KEEP', 'DELETE'].includes(result.verdict)) ? result.verdict : 'UNCERTAIN'
    };

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Graceful fallback
    return { comment: "I'm unsure.", verdict: 'UNCERTAIN' };
  }
};