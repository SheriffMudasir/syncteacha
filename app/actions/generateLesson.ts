'use server';

import { GoogleGenAI, Type } from "@google/genai";
import { LessonBlock } from "@/lib/types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateLessonContent(topic: string): Promise<LessonBlock[]> {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `You are an expert tutor. Create a concise, engaging lesson about: "${topic}".
      
      Output a JSON array of blocks. Each block has a 'type' ("text", "mermaid", "plot", or "image_prompt") and 'content'.
      
      Rules:
      1. Use "text" blocks for the spoken explanation. Keep it simple and conversational.
      2. Use "mermaid" blocks to create flowcharts or diagrams (e.g., "graph TD; A-->B;") where helpful.
      3. Use "plot" blocks for data visualizations and graphs. Content should be valid Plotly JSON (e.g., {"data":[{"x":[1,2,3],"y":[2,4,6],"type":"scatter"}],"layout":{"title":"My Graph"}}).
      4. Use "image_prompt" blocks SPARINGLY - only for realistic/artistic illustrations that cannot be achieved with diagrams or plots.
      5. Interleave text and visuals. Always start with text.
      6. Keep total length reasonable (approx 4-6 blocks).
      7. For math/science topics, prefer "plot" over "image_prompt" for graphs.
      
      Example Structure:
      [
        {"type": "text", "content": "Let's learn about..."},
        {"type": "mermaid", "content": "graph TD; A[Start]-->B[End];"},
        {"type": "text", "content": "As you can see..."},
        {"type": "plot", "content": "{\\"data\\":[{\\"x\\":[1,2,3],\\"y\\":[1,4,9],\\"type\\":\\"scatter\\"}],\\"layout\\":{\\"title\\":\\"Quadratic Growth\\"}}"}
      ]`,
            config: {
                temperature: 0.7,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            type: { type: Type.STRING, enum: ["text", "mermaid", "plot", "image_prompt"] },
                            content: { type: Type.STRING }
                        },
                        required: ["type", "content"]
                    }
                }
            }
        });

        const text = response.text;
        if (!text) return [];

        // Parse the JSON response
        return JSON.parse(text) as LessonBlock[];
    } catch (error) {
        console.error("Gemini API Error:", error);
        // Fallback if JSON fails
        return [{ type: 'text', content: "Sorry, I couldn't generate a structured lesson. Please try again." }];
    }
}

export async function generateImage(prompt: string): Promise<string | null> {
    try {
        // Using gemini-2.5-flash-image for image generation
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }]
            },
            config: {
                // Nano models do not support responseMimeType
            }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
        return null;
    } catch (error) {
        console.error("Image Generation Error:", error);
        return null;
    }
}
