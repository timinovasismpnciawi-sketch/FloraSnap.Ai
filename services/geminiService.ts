
import { GoogleGenAI, Type } from "@google/genai";
import { PlantInfo, PlantType } from "../types";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzePlantImage = async (base64Image: string): Promise<PlantInfo> => {
  const model = 'gemini-3-flash-preview';
  
  const prompt = `Identifikasi tanaman ini. Berikan penjelasan dalam Bahasa Indonesia yang keren, mudah dipahami siswa SMP/SMA (Gaya Gen Z), dan tentukan apakah tanaman ini Monokotil atau Dikotil berdasarkan ciri-ciri fisiknya. 
  Pastikan detail tentang akar, batang, daun, dan bijinya akurat.`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image.split(',')[1] || base64Image,
          },
        },
        { text: prompt },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Nama umum tanaman' },
          scientificName: { type: Type.STRING, description: 'Nama ilmiah tanaman' },
          type: { type: Type.STRING, enum: [PlantType.MONOCOT, PlantType.DICOT, PlantType.UNKNOWN] },
          confidence: { type: Type.NUMBER, description: 'Tingkat kepercayaan (0-1)' },
          explanation: {
            type: Type.OBJECT,
            properties: {
              morphology: { type: Type.STRING, description: 'Penjelasan umum bentuk fisik' },
              roots: { type: Type.STRING, description: 'Penjelasan sistem perakaran' },
              leaves: { type: Type.STRING, description: 'Penjelasan urat daun dan bentuk daun' },
              seeds: { type: Type.STRING, description: 'Penjelasan keping biji' },
              funFact: { type: Type.STRING, description: 'Fakta menarik untuk siswa' },
            },
            required: ['morphology', 'roots', 'leaves', 'seeds', 'funFact']
          },
          summary: { type: Type.STRING, description: 'Ringkasan singkat ala Gen Z' }
        },
        required: ['name', 'scientificName', 'type', 'confidence', 'explanation', 'summary']
      },
    },
  });

  // Extract text property directly as it is a getter returning string
  const text = response.text;
  if (!text) {
    throw new Error('Gagal mendapatkan respons dari AI.');
  }

  return JSON.parse(text) as PlantInfo;
};
