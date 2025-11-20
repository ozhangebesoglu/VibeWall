import { GoogleGenAI } from "@google/genai";
import { AspectRatio, ImageResolution } from "../types";

// Helper to map UI aspect ratios to API supported aspect ratios
// Supported values are "1:1", "3:4", "4:3", "9:16", and "16:9".
const mapAspectRatioToApi = (ratio: AspectRatio): string => {
  switch (ratio) {
    case AspectRatio.AR_1_1: return "1:1";
    case AspectRatio.AR_3_4: return "3:4";
    case AspectRatio.AR_4_3: return "4:3";
    case AspectRatio.AR_9_16: return "9:16";
    case AspectRatio.AR_16_9: return "16:9";
    // Mappings for unsupported but requested ratios
    case AspectRatio.AR_2_3: return "3:4"; // Closest vertical
    case AspectRatio.AR_3_2: return "4:3"; // Closest horizontal
    case AspectRatio.AR_21_9: return "16:9"; // Closest wide
    default: return "9:16";
  }
};

interface GenerateOptions {
  prompt: string;
  resolution: ImageResolution;
  aspectRatio: AspectRatio;
  referenceImage?: string; // Base64 string for remixing
}

export const generateWallpapers = async (options: GenerateOptions): Promise<string[]> => {
  // Re-initialize client to ensure latest key is used
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const apiAspectRatio = mapAspectRatioToApi(options.aspectRatio);

  // We need 4 variations. generateContent usually returns 1 result per call for image models.
  // We will fire 4 parallel requests.
  const requests = Array(4).fill(null).map(async () => {
    const parts: any[] = [];
    
    // If remixing, add the reference image first
    if (options.referenceImage) {
      // Extract base64 data if it has the prefix
      const base64Data = options.referenceImage.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: 'image/png', 
        }
      });
      parts.push({ text: `Create a new variation of this image based on this vibe: ${options.prompt}` });
    } else {
      parts.push({ text: options.prompt });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: parts,
        },
        config: {
          imageConfig: {
            aspectRatio: apiAspectRatio,
            imageSize: options.resolution,
          }
        },
      });

      // Extract image from response
      if (response.candidates && response.candidates.length > 0) {
        const parts = response.candidates[0].content.parts;
        for (const part of parts) {
          if (part.inlineData && part.inlineData.data) {
            return `data:image/png;base64,${part.inlineData.data}`;
          }
        }
      }
      return null;
    } catch (error) {
      console.error("Error generating single image variant:", error);
      return null;
    }
  });

  const results = await Promise.all(requests);
  return results.filter((res): res is string => res !== null);
};