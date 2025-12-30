'use server';

import { GoogleGenAI, Type } from "@google/genai";
import { LessonBlock, QuestionData } from "@/lib/types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateExamSolution(questionData: QuestionData): Promise<LessonBlock[]> {
    try {
        const { examType, subject, year, questionNumber, questionText, imageBase64 } = questionData;

        // Build the context string
        const contextStr = `${examType} ${year} - ${subject} - Question ${questionNumber}`;

        // Build prompt parts
        const promptParts: any[] = [];

        // Add image if provided
        if (imageBase64) {
            // Extract base64 data and mime type
            const matches = imageBase64.match(/^data:(.+);base64,(.+)$/);
            if (matches) {
                const mimeType = matches[1];
                const base64Data = matches[2];
                promptParts.push({
                    inlineData: {
                        mimeType: mimeType,
                        data: base64Data
                    }
                });
            }
        }

        // Build the text prompt
        const textPrompt = `You are an expert tutor helping students prepare for ${examType} examinations.

CONTEXT: ${contextStr}

${questionText ? `QUESTION TEXT: ${questionText}` : 'QUESTION: Analyze the question from the provided image.'}

${imageBase64 ? 'NOTE: The question image has been provided above. Carefully examine all diagrams, figures, and text in the image.' : ''}

YOUR TASK: Solve this ${subject} question step-by-step for a YouTube tutorial video.

OUTPUT FORMAT: Return a JSON array of blocks. Each block has 'type' ("text", "mermaid", "plot", or "image_prompt") and 'content'.

RULES:
1. Start with a friendly introduction: "Today, we're solving ${contextStr}..."
2. If there's a diagram in the question, describe it clearly for viewers
3. Break down the solution into clear, numbered steps
4. For EACH STEP: Explain WHY you're doing it, not just what you're doing
5. Use "mermaid" blocks for flowcharts, diagrams, or geometric figures where helpful
6. Use "plot" blocks for graphs with data (Plotly JSON format)
7. End with: The correct answer, a complete explanation of why it's correct, and a tip for remembering this type of question
8. Keep explanations thorough - students should fully understand the concept
9. Use simple, conversational language suitable for speaking aloud
10. Total: 6-10 blocks for a complete, educational solution

EXAMPLE STRUCTURE:
[
  {"type": "text", "content": "Welcome! Today, we're solving ${examType} ${year}, ${subject}, Question ${questionNumber}. Let's read the question together..."},
  {"type": "text", "content": "Step 1: Identify what we know... [thorough explanation]"},
  {"type": "mermaid", "content": "graph TD; A[Given]-->B[Find]-->C[Apply]-->D[Answer];"},
  {"type": "text", "content": "Step 2: Apply the formula... [thorough explanation]"},
  {"type": "text", "content": "Step 3: Calculate the result... [thorough explanation]"},
  {"type": "text", "content": "Therefore, the correct answer is [X]. This is because... [comprehensive explanation]. Remember: [tip for similar questions]"}
]`;

        promptParts.push({ text: textPrompt });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: promptParts
            },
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

        return JSON.parse(text) as LessonBlock[];
    } catch (error) {
        console.error("Gemini API Error:", error);
        return [{ type: 'text', content: "Sorry, I couldn't solve this question. Please try again or check your question details." }];
    }
}

// Keep the original function for general lessons
export async function generateLessonContent(topic: string): Promise<LessonBlock[]> {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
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
        {"type": "plot", "content": "{\\\"data\\\":[{\\\"x\\\":[1,2,3],\\\"y\\\":[1,4,9],\\\"type\\\":\\\"scatter\\\"}],\\\"layout\\\":{\\\"title\\\":\\\"Quadratic Growth\\\"}}"}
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
