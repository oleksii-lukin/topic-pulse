import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { fetchMutation } from 'convex/nextjs'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { z } from 'zod'

const bulkActionSchema = z.object({
  approvals: z.array(z.object({
    input: z.string(),
    analysis: z.object({
      type: z.enum(['exact_match', 'child_interest', 'parent_interest', 'related_interest', 'new_interest']),
      confidence: z.number(),
      matchedInterest: z.object({
        id: z.string(),
        name: z.string(),
        description: z.string().optional(),
      }).optional(),
      suggestedInterest: z.object({
        name: z.string(),
        description: z.string(),
        icon: z.string().optional(),
        slug: z.string(),
      }).optional(),
      relationships: z.object({
        parentIds: z.array(z.string()).optional(),
        childIds: z.array(z.string()).optional(),
        relatedIds: z.array(z.string()).optional(),
      }),
      reasoning: z.string(),
      keywords: z.array(z.string()),
    }),
  })),
})

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { approvals } = bulkActionSchema.parse(body)

    const results = []

    for (const approval of approvals) {
      try {
        if (approval.analysis.type === 'new_interest' && approval.analysis.suggestedInterest) {
          // Create new interest
          const interestId = await fetchMutation(api.interests.create, {
            name: approval.analysis.suggestedInterest.name,
            slug: approval.analysis.suggestedInterest.slug,
            description: approval.analysis.suggestedInterest.description,
            icon: approval.analysis.suggestedInterest.icon,
            parentInterestIds: approval.analysis.relationships.parentIds as Id<"interests">[],
            relatedInterestIds: approval.analysis.relationships.relatedIds as Id<"interests">[],
          })

          results.push({
            input: approval.input,
            action: 'created',
            interestId,
            name: approval.analysis.suggestedInterest.name,
          })
        } else if (approval.analysis.type === 'child_interest' && approval.analysis.suggestedInterest) {
          // Create as child interest
          const interestId = await fetchMutation(api.interests.create, {
            name: approval.analysis.suggestedInterest.name,
            slug: approval.analysis.suggestedInterest.slug,
            description: approval.analysis.suggestedInterest.description,
            icon: approval.analysis.suggestedInterest.icon,
            parentInterestIds: approval.analysis.relationships.parentIds as Id<"interests">[],
            relatedInterestIds: approval.analysis.relationships.relatedIds as Id<"interests">[],
          })

          results.push({
            input: approval.input,
            action: 'created_as_child',
            interestId,
            name: approval.analysis.suggestedInterest.name,
            parentIds: approval.analysis.relationships.parentIds,
          })
        } else if (approval.analysis.type === 'exact_match' && approval.analysis.matchedInterest) {
          // Log exact match - no action needed
          results.push({
            input: approval.input,
            action: 'matched_existing',
            interestId: approval.analysis.matchedInterest.id,
            name: approval.analysis.matchedInterest.name,
          })
        } else {
          // Other types - log for manual review
          results.push({
            input: approval.input,
            action: 'needs_manual_review',
            type: approval.analysis.type,
            reasoning: approval.analysis.reasoning,
          })
        }
      } catch (error) {
        console.error(`Failed to process interest "${approval.input}":`, error)
        results.push({
          input: approval.input,
          action: 'error',
          error: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }

    return NextResponse.json({
      success: true,
      results,
      summary: {
        total: approvals.length,
        created: results.filter(r => r.action === 'created' || r.action === 'created_as_child').length,
        matched: results.filter(r => r.action === 'matched_existing').length,
        needsReview: results.filter(r => r.action === 'needs_manual_review').length,
        errors: results.filter(r => r.action === 'error').length,
      },
    })

  } catch (error) {
    console.error('Bulk interest action error:', error)
    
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
