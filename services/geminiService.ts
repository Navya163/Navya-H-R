
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

export const editImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is configured.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `You are a professional product photographer and photo retoucher. Apply the following edit to the image provided: ${prompt}. Focus on maintaining high quality, realistic lighting, and professional aesthetics. Return only the edited image.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("The model did not return an image. Please try a different prompt.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
