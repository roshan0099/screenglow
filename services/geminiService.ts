import { GoogleGenAI, Type } from "@google/genai";

const getFileBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const suggestGradients = async (file: File): Promise<string[]> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.warn("API Key is missing for Gemini");
      return [];
    }

    // Initialize with direct object parameter
    const ai = new GoogleGenAI({ apiKey });
    const base64Data = await getFileBase64(file);

    const prompt = `
      Analyze the colors and mood of this image. 
      Generate 4 distinct, aesthetic CSS linear-gradient strings that would serve as a beautiful background for this image. 
      The gradients should compliment the image's dominant colors. 
      Do not explain. Just return the array.
    `;

    // Updated to use the recommended gemini-3-flash-preview model
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            gradients: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of CSS linear-gradient strings"
            }
          },
          propertyOrdering: ["gradients"],
        }
      }
    });

    // Directly access .text property as it's not a method
    const jsonStr = response.text?.trim() || '{}';
    const json = JSON.parse(jsonStr);
    return json.gradients || [];

  } catch (error) {
    console.error("Gemini suggestion failed:", error);
    return [];
  }
};