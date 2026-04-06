import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { generateAIResponse } from '@/lib/ai/utils';
import { getTopicGenerationSystemPrompt, getTopicGenerationUserPrompt } from '@/lib/ai/prompts/topic-generation';
import { getRuntimeAIConfig } from '@/lib/ai/config';
import { z } from 'zod';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const requestSchema = z.object({
  interests: z.array(z.string()).min(1),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  discardedTopics: z.array(z.string()).optional().default([]),
});

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { interests, difficulty, discardedTopics } = requestSchema.parse(body);

    // Get AI configuration and check if enabled
    const aiConfig = await getRuntimeAIConfig();
    if (!aiConfig.enabled) {
      return NextResponse.json({ error: 'AI features are disabled' }, { status: 503 });
    }

    // Generate AI response
    const systemPrompt = getTopicGenerationSystemPrompt();
    const userPrompt = getTopicGenerationUserPrompt(interests, difficulty, discardedTopics);

    const fullPrompt = `${systemPrompt}\n\nUSER REQUEST:\n${userPrompt}`;

    // Note: Using non-streaming generation for simplicity as the JSON is small
    const result = await generateAIResponse(fullPrompt);

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to generate topic' }, { status: 500 });
    }

    // Attempt to extract and parse JSON from the AI response
    let topicData;
    try {
      const sanitizedText = result.text.trim();
      const jsonMatch = sanitizedText.match(/```json\n?([\s\S]*?)\n?```/) ||
        sanitizedText.match(/{[\s\S]*}/);
      const jsonContent = jsonMatch ? (Array.isArray(jsonMatch) ? jsonMatch[1] || jsonMatch[0] : jsonMatch[0]) : sanitizedText;

      topicData = JSON.parse(jsonContent);
    } catch (parseErr) {
      console.error('Failed to parse AI response as JSON:', result.text);
      return NextResponse.json({ error: 'Invalid AI response format' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      topic: topicData,
    });

  } catch (error) {
    console.error('Topic generation error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json({
        error: 'Invalid request',
        details: error.issues,
      }, { status: 400 });
    }

    return NextResponse.json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
