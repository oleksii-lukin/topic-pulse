import { createOpenAI } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";

/**
 * Topic Generator Service
 * Handles generation of Main Topics, Secret Modifiers, and Mission Cards.
 */

const openai = process.env.OPENAI_API_KEY
  ? createOpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

/**
 * Fallback Mock Data for Development
 */
const MOCK_TOPICS = [
  { name: "Future of Neural Interfaces", description: "How merging brains with AI will change humanity.", keywords: ["neural", "integration", "bio-ethics"] },
  { name: "The Silence of Space", description: "Deep space exploration and the psychological impact on crews.", keywords: ["void", "isolation", "colonization"] },
  { name: "Sustainable Fashion Tech", description: "Bio-engineered fabrics and zero-waste manufacturing.", keywords: ["circular", "textiles", "innovation"] },
];

const MOCK_MODIFIERS = [
  { name: "No Verbs Allowed", description: "Practice speaking using only nouns and adjectives for 2 minutes.", keywords: [] },
  { name: "The Optimist Rule", description: "Every sentence must start with a positive outlook.", keywords: [] },
  { name: "Whisper Mode", description: "Maintain a low volume to practice projection and clarity.", keywords: [] },
];

export async function generateMainTopics(count: number = 3, avoid: string[] = []) {
  if (!openai) {
    console.warn("[AI] No OpenAI API key found. Using mock topics.");
    return MOCK_TOPICS.filter(t => !avoid.includes(t.name)).slice(0, count);
  }

  try {
    const { object } = await generateObject({
      model: openai("gpt-4o"),
      schema: z.object({
        topics: z.array(z.object({
          name: z.string(),
          description: z.string(),
          keywords: z.array(z.string()),
        })),
      }),
      prompt: `Generate ${count} engaging, futuristic, and intellectually stimulating topics for a language exchange platform. 
      The topics should be broad enough to sustain a 6-hour cycle of discussion but specific enough to be interesting.
      Avoid common cliches. Focus on tech, philosophy, environment, and culture.
      
      AVOID the following topics which were recently used: ${avoid.join(", ")}`,
    });
    return object.topics;
  } catch (error) {
    console.error("[AI] Topic generation failed:", error);
    return MOCK_TOPICS.slice(0, count);
  }
}

/**
 * Generate Secret Modifier topics — conversational "twists" or constraints
 * that add variety within a 2-hour cycle.
 */
export async function generateModifiers(count: number = 3, avoid: string[] = []) {
  if (!openai) {
    console.warn("[AI] No OpenAI API key found. Using mock modifiers.");
    return MOCK_MODIFIERS.filter(m => !avoid.includes(m.name)).slice(0, count);
  }

  try {
    const { object } = await generateObject({
      model: openai("gpt-4o"),
      schema: z.object({
        modifiers: z.array(z.object({
          name: z.string(),
          description: z.string(),
          keywords: z.array(z.string()),
        })),
      }),
      prompt: `Generate ${count} creative "Secret Modifier" topics for a language learning platform.
      These are fun conversational constraints or twists applied on top of the main discussion topic.
      Examples: role-play scenarios, communication rules, perspective shifts.
      
      Each modifier should:
      - Have a catchy short name (3-6 words)
      - A clear 1-sentence description of the constraint
      - 0-3 keywords (can be empty)
      
      AVOID these recently used modifiers: ${avoid.join(", ")}`,
    });
    return object.modifiers;
  } catch (error) {
    console.error("[AI] Modifier generation failed:", error);
    return MOCK_MODIFIERS.slice(0, count);
  }
}

export async function generateMissionCard(topic: string, modifier: string, level: string) {
  if (!openai) {
    console.warn("[AI] No OpenAI API key found. Using mock mission card.");
    return {
      context: `You are discussing ${topic} with the constraint: ${modifier}.`,
      keywords: ["proficiency", "vocabulary", "fluency"],
      missions: [
        "Use 3 specific terms related to the topic.",
        "Ask your partner a challenging open-ended question.",
        "Reflect on the long-term impact of this trend."
      ]
    };
  }

  try {
    const { object } = await generateObject({
      model: openai("gpt-4o"),
      schema: z.object({
        context: z.string(),
        keywords: z.array(z.string()),
        missions: z.array(z.string()),
      }),
      prompt: `Generate a language learning "Mission Card" for:
      - Topic: ${topic}
      - Modifier (Twist): ${modifier}
      - CEFR Level: ${level}
      
      Provide:
      1. A short immersive context (2-3 sentences).
      2. 5 level-appropriate vocabulary keywords.
      3. 3 specific conversational missions (tasks) to achieve in the session.`,
    });
    return object;
  } catch (error) {
    console.error("[AI] Mission card generation failed:", error);
    return null;
  }
}
