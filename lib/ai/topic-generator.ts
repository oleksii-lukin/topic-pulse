import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateObject, LanguageModel } from "ai";
import { z } from "zod";

/**
 * Topic Generator Service
 * Handles generation of Main Topics, Secret Modifiers, and Mission Cards.
 */

export interface AiSettings {
  'llm-provider'?: string;
  'openai-api-key'?: string;
  'anthropic-api-key'?: string;
  'lm-studio-url'?: string;
  'lm-studio-model'?: string;
  'openrouter-api-key'?: string;
  'openrouter-model'?: string;
}

/**
 * Get the appropriate LLM model based on settings.
 */
function getModel(settings?: AiSettings): LanguageModel | null {
  const provider = settings?.['llm-provider'];
  if (!provider) return null;

  if (provider === 'lm-studio') {
    let baseURL = settings?.['lm-studio-url']?.trim();
    if (!baseURL) return null;

    if (baseURL.endsWith('/')) {
      baseURL = baseURL.slice(0, -1);
    }
    if (!baseURL.includes('/v1') && !baseURL.includes('/api/v1')) {
      baseURL = `${baseURL}/v1`;
    }

    const modelId = settings?.['lm-studio-model'] || 'auto';
    const lmStudio = createOpenAICompatible({
      name: 'lm-studio',
      baseURL,
    });
    return lmStudio(modelId);
  }

  if (provider === 'anthropic') {
    const apiKey = settings?.['anthropic-api-key'];
    if (!apiKey) return null;
    const anthropic = createAnthropic({ apiKey });
    return anthropic('claude-3-5-sonnet-20240620');
  }

  if (provider === 'openai') {
    const apiKey = settings?.['openai-api-key'] || process.env.OPENAI_API_KEY;
    if (!apiKey) return null;
    const openai = createOpenAI({ apiKey });
    return openai('gpt-4o');
  }

  if (provider === 'openrouter') {
    const apiKey = settings?.['openrouter-api-key'] || process.env.OPENROUTER_API_KEY;
    const modelId = settings?.['openrouter-model'];
    if (!apiKey || !modelId) return null;
    const openrouter = createOpenAICompatible({
      name: 'openrouter',
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey,
    });
    return openrouter(modelId);
  }

  return null;
}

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

export async function generateMainTopics(count: number = 3, avoid: string[] = [], settings?: AiSettings, interest?: string) {
  const model = getModel(settings);
  if (!model) {
    console.warn("[AI] No LLM model configured. Using mock topics.");
    return MOCK_TOPICS.filter(t => !avoid.includes(t.name)).slice(0, count);
  }

  try {
    const { object } = await generateObject({
      model,
      schema: z.object({
        topics: z.array(z.object({
          name: z.string(),
          description: z.string(),
          icon: z.string(),
          keywords: z.array(z.string()),
          vocabulary: z.array(z.string()),
          questions: z.array(z.string()),
          options: z.array(z.string()),
          difficulty: z.string().optional(),
        })),
      }),
      prompt: `Generate ${count} engaging, futuristic, and intellectually stimulating topics for a language exchange platform.
      ${interest ? `These topics must be specifically related to the interest: "${interest}".` : ""}
      The topics should be broad enough to sustain a 6-hour cycle of discussion but specific enough to be interesting.
      Avoid common cliches. Focus on tech, philosophy, environment, and culture.
      
      For each topic, provide:
      1. A catchy name (Title Case, max 40 chars)
      2. A clear description (max 150 chars)
      3. A relevant emoji as an icon
      4. 3-5 keywords for discovery
      5. 5-8 relevant vocabulary terms for language learners
      6. 3-5 thought-provoking discussion questions
      7. 3-4 multiple-choice options or activity prompts
      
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
export async function generateModifiers(count: number = 3, avoid: string[] = [], settings?: AiSettings, interest?: string) {
  const model = getModel(settings);
  if (!model) {
    console.warn("[AI] No LLM model configured. Using mock modifiers.");
    return MOCK_MODIFIERS.filter(m => !avoid.includes(m.name)).slice(0, count);
  }

  try {
    const { object } = await generateObject({
      model,
      schema: z.object({
        modifiers: z.array(z.object({
          name: z.string(),
          description: z.string(),
          icon: z.string(),
          keywords: z.array(z.string()),
          vocabulary: z.array(z.string()),
          questions: z.array(z.string()),
          options: z.array(z.string()),
        })),
      }),
      prompt: `Generate ${count} creative "Secret Modifier" topics for a language learning platform.
      ${interest ? `These modifiers should be related to or compatible with the interest: "${interest}".` : ""}
      These are fun conversational constraints or twists applied on top of the main discussion topic.
      Examples: role-play scenarios, communication rules, perspective shifts.
      
      For each modifier, provide:
      1. A catchy short name (3-6 words)
      2. A clear 1-sentence description of the constraint
      3. A relevant emoji as an icon
      4. 0-3 keywords (can be empty)
      5. 3-5 relevant vocabulary terms for this constraint
      6. 2-3 specific questions or prompts for this modifier
      7. 2-3 activity options
      
      AVOID these recently used modifiers: ${avoid.join(", ")}`,
    });
    return object.modifiers;
  } catch (error) {
    console.error("[AI] Modifier generation failed:", error);
    return MOCK_MODIFIERS.slice(0, count);
  }
}

export async function generateMissionCard(topic: string, modifier: string, level: string, settings?: AiSettings) {
  const model = getModel(settings);
  if (!model) {
    console.warn("[AI] No LLM model configured. Using mock mission card.");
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
      model,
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
