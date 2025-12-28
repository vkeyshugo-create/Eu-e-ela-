
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export async function categorizeMedia(title: string, content: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Perform a deep analysis of this media item using Google Search. 
      Title: ${title}
      Content: ${content}
      
      Provide a category and 3 tags. If this is a known topic, ensure tags are highly accurate.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["category", "tags"]
        }
      }
    });
    
    // Extract grounding chunks if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .filter((chunk: any) => chunk.web)
      .map((chunk: any) => ({
        title: chunk.web.title || "External Source",
        uri: chunk.web.uri
      }));

    return {
      ...JSON.parse(response.text),
      sources
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    return { category: "Unsorted", tags: [], sources: [] };
  }
}

export async function enhanceNote(text: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Improve the clarity and flow of this short note, keeping the tone elegant and professional: "${text}"`,
    });
    return response.text;
  } catch (error) {
    return text;
  }
}
