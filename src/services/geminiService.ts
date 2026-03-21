import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface HistoricalEra {
  id: string;
  name: string;
  description: string;
  prompt: string;
  imageSeed: string;
}

export const ERAS: HistoricalEra[] = [
  {
    id: "ancient-egypt",
    name: "Ancient Egypt",
    description: "Stand among the pyramids and pharaohs.",
    prompt: "an ancient Egyptian setting with pyramids in the background, the person wearing traditional Egyptian royal attire like a nemes headcloth and ornate collar",
    imageSeed: "egypt"
  },
  {
    id: "ancient-greece",
    name: "Ancient Greece",
    description: "Walk the marble halls of the Athenian Acropolis.",
    prompt: "an Ancient Greek setting with the Parthenon in the background, the person wearing a white chiton or hoplite armor with a crested helmet",
    imageSeed: "greece"
  },
  {
    id: "samurai-japan",
    name: "Samurai Japan",
    description: "The age of honor and cherry blossoms.",
    prompt: "a feudal Japanese garden with cherry blossoms and a pagoda, the person wearing traditional samurai armor or a formal silk kimono",
    imageSeed: "samurai"
  },
  {
    id: "medieval-knight",
    name: "Medieval Knight",
    description: "A champion of the 13th-century courts.",
    prompt: "a medieval castle courtyard with banners, the person wearing a full suit of shining plate armor or noble medieval garments",
    imageSeed: "knight"
  },
  {
    id: "pirate-golden-age",
    name: "Pirate Golden Age",
    description: "Command the high seas of the Caribbean.",
    prompt: "the deck of a 1700s pirate ship at sea, the person wearing a captain's tricorn hat, leather vest, and holding a vintage compass",
    imageSeed: "pirate"
  },
  {
    id: "renaissance",
    name: "Renaissance Italy",
    description: "Become a masterpiece in 15th-century Florence.",
    prompt: "a Renaissance portrait style, the person wearing elaborate 15th-century Italian noble clothing, standing in a grand villa with classical art in the background",
    imageSeed: "renaissance"
  },
  {
    id: "french-revolution",
    name: "French Revolution",
    description: "Liberty, Equality, Fraternity in 1789 Paris.",
    prompt: "a 1789 Paris street scene with revolutionary flags, the person wearing a tricorne hat and a blue revolutionary coat",
    imageSeed: "revolution"
  },
  {
    id: "wild-west",
    name: "Wild West",
    description: "The rugged American frontier of the 1880s.",
    prompt: "an 1880s American frontier town with a saloon, the person wearing a dusty duster coat, cowboy hat, and boots",
    imageSeed: "western"
  },
  {
    id: "victorian",
    name: "Victorian London",
    description: "Step into the foggy streets of the 19th century.",
    prompt: "a Victorian London street scene with cobblestones and gas lamps, the person wearing formal 19th-century attire like a top hat or a bustle dress",
    imageSeed: "victorian"
  },
  {
    id: "roaring-20s",
    name: "Roaring 20s",
    description: "Join the jazz age and art deco glamour.",
    prompt: "a 1920s jazz club with art deco decorations, the person wearing flapper style dress or a sharp tuxedo with a fedora",
    imageSeed: "jazz"
  },
  {
    id: "space-race",
    name: "Space Race",
    description: "The dawn of the cosmic era in the 1960s.",
    prompt: "a 1960s NASA mission control center or standing on the moon, the person wearing a vintage Apollo-era spacesuit",
    imageSeed: "space"
  }
];

export async function timeTravelPhoto(base64Image: string, era: HistoricalEra, customInstructions?: string): Promise<string> {
  // First, use gemini-3.1-pro-preview to analyze the image
  const analysisResponse = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image.split(",")[1] || base64Image
          }
        },
        {
          text: "Analyze this person's facial features, expression, and lighting. Provide a brief description that can be used to maintain their identity when placing them in a new scene."
        }
      ]
    }
  });

  const faceDescription = analysisResponse.text || "a person";
  const modifierText = customInstructions ? `\n\nAdditional user instructions: ${customInstructions}` : "";

  // Now use gemini-2.5-flash-image to perform the "time travel" edit
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image.split(",")[1] || base64Image
          }
        },
        {
          text: `Transform this photo into a historical scene. The person in the photo is ${faceDescription}. Place them in ${era.prompt}. Maintain their facial identity and expression perfectly, but change their clothing and the entire background to be historically accurate to the era. High quality, cinematic lighting, realistic.${modifierText}`
        }
      ]
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to generate time-travel photo");
}
