import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { streamAIAnalysis } from '@/lib/ai/utils'
import {
  getInterestAnalysisSystemPrompt,
  getInterestAnalysisUserPrompt,
  type InterestAnalysisResult
} from '@/lib/ai/prompts/interest-analysis'
import { getRuntimeAIConfig } from '@/lib/ai/config'
import { fetchQuery } from 'convex/nextjs'
import { api } from '@/convex/_generated/api'
import { z } from 'zod'
import { createTextStreamResponse } from 'ai'
import fs from 'node:fs/promises'
import path from 'node:path'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const requestSchema = z.object({
  input: z.string().min(1).max(500),
  includeInactive: z.boolean().optional().default(false),
})

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { input, includeInactive } = requestSchema.parse(body)

    // Get AI configuration and check if enabled
    const aiConfig = await getRuntimeAIConfig()
    if (!aiConfig.enabled) {
      return NextResponse.json({ error: 'AI features are disabled' }, { status: 503 })
    }

    // Fetch existing interests from Convex
    const interests = await fetchQuery(api.interests.list, {})

    // Filter inactive interests if requested
    const activeInterests = includeInactive
      ? interests
      : interests.filter(interest => interest.isActive)

    // Format interests for AI prompt (only what's needed for tree building)
    const formattedInterests = activeInterests.map(interest => ({
      id: interest._id,
      name: interest.name,
      description: interest.description,
      parentIds: interest.parentInterestIds,
    }))

    // Generate AI response
    const systemPrompt = getInterestAnalysisSystemPrompt()
    const userPrompt = getInterestAnalysisUserPrompt(input, formattedInterests)

    const fullPrompt = `${systemPrompt}\n\nUSER REQUEST:\n${userPrompt}`

    // Save prompt to file for manual testing/replication in LM Studio
    try {
      const promptPath = path.join(process.cwd(), 'app/api/analyze-interest/last-prompt.txt')
      await fs.writeFile(promptPath, fullPrompt, 'utf-8')
    } catch (fsErr) {
      console.error('Failed to save debug prompt:', fsErr)
    }

    // Return streaming response
    const streamResult = await streamAIAnalysis(fullPrompt);

    // Log response in background for debugging on the server
    (async () => {
      try {
        const text = await streamResult.text
        console.log(`[AI Server Log] Analysis for "${input.substring(0, 30)}...":`)
        console.log(text)
      } catch (err: unknown) {
        console.error('[AI Server Error] Stream failed:', err)
      }
    })()

    return createTextStreamResponse({
      textStream: streamResult.textStream,
      headers: {
        'x-vercel-ai-usage': 'true',
      },
    })

  } catch (error) {
    console.error('Interest analysis error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({
        error: 'Invalid request',
        details: error.issues
      }, { status: 400 })
    }

    return NextResponse.json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
