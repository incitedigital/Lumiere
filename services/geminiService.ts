import { GoogleGenAI, Modality, Type } from "@google/genai";
import { LandmarkData } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Step 1: Analyze the image to identify the landmark.
 * Uses gemini-3-pro-preview for superior image understanding.
 */
export const identifyLandmark = async (base64Image: string, mimeType: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          {
            text: "Identify the primary landmark or building in this image. Return ONLY the specific name of the landmark. If no landmark is found, say 'Unknown'."
          }
        ]
      }
    });

    const text = response.text;
    if (!text) throw new Error("No text returned from vision model");
    return text.trim();
  } catch (error) {
    console.error("Vision Error:", error);
    throw new Error("Failed to identify landmark.");
  }
};

/**
 * Step 2: Get historical details using Google Search.
 * Uses gemini-2.5-flash for speed and search grounding.
 */
export const getLandmarkHistory = async (landmarkName: string): Promise<LandmarkData> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Provide a captivating, 3-sentence historical summary of ${landmarkName}. Focus on interesting facts for a tourist.`,
      config: {
        tools: [{ googleSearch: {} }],
        // Note: responseMimeType JSON is NOT allowed with googleSearch
      }
    });

    const text = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    if (!text) throw new Error("No details found");

    return {
      name: landmarkName,
      description: text,
      groundingChunks: groundingChunks.map((chunk: any) => ({
        web: chunk.web
      })).filter((c: any) => c.web)
    };

  } catch (error) {
    console.error("Search Error:", error);
    throw new Error("Failed to retrieve history.");
  }
};

/**
 * Step 3: Generate Speech from text.
 * Uses gemini-2.5-flash-preview-tts.
 */
export const generateSpeech = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: {
        parts: [{ text: text }]
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // A warm, engaging voice
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
        throw new Error("No audio data returned");
    }

    return base64Audio;
  } catch (error) {
    console.error("TTS Error:", error);
    throw new Error("Failed to generate audio.");
  }
};