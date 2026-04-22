'use client'

import { useState } from 'react'
import { useQuery, useMutation } from 'convex/react'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Tick01Icon,
  Cancel01Icon,
  Loading03Icon,
  CheckmarkCircle02Icon
} from "@hugeicons/core-free-icons"
import { requestNotificationPermission, sendNotification } from '@/lib/browser-notifications'
import { useEffect } from 'react'

interface InterestAnalysis {
  input: string
  analysis: {
    type: 'exact_match' | 'child_interest' | 'parent_interest' | 'related_interest' | 'new_interest'
    confidence: number
    matchedInterest?: {
      name: string
      description?: string
    }
    suggestedInterest?: {
      name: string
      description: string
      icon?: string
      slug: string
    }
    relationships: {
      parentNames?: string[]
      childNames?: string[]
    }
    reasoning: string
    keywords: string[]
  }
  status: 'pending' | 'processing' | 'completed' | 'error'
  error?: string
  action?: 'approve' | 'reject' | 'modify'
  isSaving?: boolean
  isSaved?: boolean
  tokenCount?: number
}

export default function InterestProcessorPage() {
  const [inputText, setInputText] = useState('')
  const [analyses, setAnalyses] = useState<InterestAnalysis[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentProgress, setCurrentProgress] = useState(0)

  useEffect(() => {
    requestNotificationPermission()
  }, [])

  const existingInterests = useQuery(api.interests.list, {}) || []
  const createInterest = useMutation(api.interests.create)

  const loadFromFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      setInputText(text)
      console.log('File loaded successfully')
    } catch {
      console.error('Failed to load file')
    }
  }

  const processInterests = async () => {
    const lines = inputText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)

    if (lines.length === 0) {
      console.error('No interests to process')
      return
    }

    setIsProcessing(true)
    setCurrentProgress(0)

    const newAnalyses: InterestAnalysis[] = lines.map(input => ({
      input,
      analysis: {
        type: 'new_interest' as const,
        confidence: 0,
        relationships: {},
        reasoning: '',
        keywords: [],
      },
      status: 'pending' as const,
    }))

    setAnalyses(newAnalyses)

    // Process one by one
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]

      // Check for exact match locally first to skip AI call entirely
      const exactLocalMatch = existingInterests.find(
        ei => ei.name.toLowerCase() === line.toLowerCase()
      )

      if (exactLocalMatch) {
        setAnalyses(prev => prev.map((item, index) =>
          index === i ? {
            ...item,
            status: 'completed',
            analysis: {
              ...item.analysis,
              type: 'exact_match',
              confidence: 100,
              matchedInterest: { name: exactLocalMatch.name, description: exactLocalMatch.description },
              relationships: {
                parentNames: exactLocalMatch.parentInterestIds?.map(pid =>
                  existingInterests.find(i => i._id === pid)?.name
                ).filter(Boolean) as string[] || [],
                childNames: exactLocalMatch.childInterestIds?.map(cid =>
                  existingInterests.find(i => i._id === cid)?.name
                ).filter(Boolean) as string[] || []
              },
              reasoning: 'Exact match found in existing taxonomy (locally verified).',
            }
          } : item
        ))
        setCurrentProgress((i + 1) / lines.length * 100)
        // Small delay for natural flow
        await new Promise(resolve => setTimeout(resolve, 50))
        continue
      }

      // Update current item status and start global progress for AI phase
      setAnalyses(prev => prev.map((item, index) =>
        index === i ? { ...item, status: 'processing', tokenCount: 0 } : item
      ))
      setCurrentProgress(((i + 0.05) / lines.length) * 100)

      console.log(`Analyzing interest ${i + 1}/${lines.length}: ${line}`)

      try {
        const response = await fetch('/api/analyze-interest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ input: line, includeInactive: false }),
        })

        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`)
        }

        const reader = response.body?.getReader()
        if (!reader) throw new Error('No reader available')

        const decoder = new TextDecoder()
        let fullGeneratedText = ''
        let currentTokens = 0

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          fullGeneratedText += chunk
          currentTokens += 1

          // Throttle updates slightly to avoid React overload but keep it responsive
          if (currentTokens % 2 === 0 || currentTokens < 5) {
            setAnalyses(prev => prev.map((item, index) =>
              index === i ? {
                ...item,
                tokenCount: currentTokens,
              } : item
            ))
            // Partial global progress feel
            setCurrentProgress(((i + Math.min(0.9, currentTokens / 200)) / lines.length) * 100)
          }
        }

        console.log(`Stream finished for index ${i}, total chunks: ${currentTokens}`)

        // Final text processing - extract the text content from the stream
        const streamParts = fullGeneratedText.split('\n').filter(l => l.trim())
        let textContent = ''

        for (const sLine of streamParts) {
          if (sLine.startsWith('0:')) {
            try {
              textContent += JSON.parse(sLine.substring(2))
            } catch {
              // Fallback if JSON parse fails - take everything between quotes
              const quoteMatch = sLine.match(/"(.*)"/)
              textContent += quoteMatch ? quoteMatch[1] : sLine.substring(2)
            }
          } else if (!/^[a-z0-9]+:/.test(sLine)) {
            // Raw text fallback if it doesn't look like an AI SDK marker
            textContent += sLine
          }
        }

        // Catch-all fallback: if we got nothing via markers, use raw text but strip common markers
        if (!textContent.trim() && fullGeneratedText) {
          textContent = fullGeneratedText.replace(/^[0-9a-z]+:"/gm, '').replace(/"$/gm, '')
        }

        // Parse and validate AI response
        try {
          let analysisContent = textContent.trim()
          const jsonMatch = analysisContent.match(/```json\n?([\s\S]*?)\n?```/)
          if (jsonMatch) {
            analysisContent = jsonMatch[1].trim()
          }

          const result = JSON.parse(analysisContent)

          setAnalyses(prev => prev.map((item, index) =>
            index === i ? {
              ...item,
              status: 'completed',
              analysis: result
            } : item
          ))
        } catch (parseError) {
          console.group('Interest Processor: AI Parse Error');
          console.error('Error detail:', parseError);
          console.log('Raw text received:', textContent);
          console.log('Full stream content:', fullGeneratedText);
          console.groupEnd();

          setAnalyses(prev => prev.map((item, index) =>
            index === i ? {
              ...item,
              status: 'error',
              error: `Parse Error: ${parseError instanceof Error ? parseError.message : 'Invalid JSON'}. See console for raw data.`
            } : item
          ))
        }

      } catch (error) {
        console.error('Process error:', error)
        setAnalyses(prev => prev.map((item, index) =>
          index === i ? {
            ...item,
            status: 'error',
            error: error instanceof Error ? error.message : 'Network error'
          } : item
        ))
      }

      setCurrentProgress((i + 1) / lines.length * 100)

      // Small delay to avoid overwhelming the API
      await new Promise(resolve => setTimeout(resolve, 500))
    }

    setIsProcessing(false)
    console.log(`Processed ${lines.length} interests`)

    sendNotification('Processing Complete', {
      body: `Successfully analyzed ${lines.length} interests.`,
    })
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'exact_match': return 'bg-green-100 text-green-800'
      case 'child_interest': return 'bg-blue-100 text-blue-800'
      case 'parent_interest': return 'bg-purple-100 text-purple-800'
      case 'related_interest': return 'bg-orange-100 text-orange-800'
      case 'new_interest': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'exact_match': return 'Exact Match'
      case 'child_interest': return 'Child Interest'
      case 'parent_interest': return 'Parent Interest'
      case 'related_interest': return 'Related Interest'
      case 'new_interest': return 'New Interest'
      default: return type
    }
  }

  const handleAction = async (index: number, action: 'approve' | 'reject' | 'modify') => {
    // 1. Update local action state
    setAnalyses(prev => prev.map((item, i) =>
      i === index ? { ...item, action } : item
    ))

    // 2. If approved, save to database
    if (action === 'approve') {
      const item = analyses[index]

      // Skip if already saved or saving
      if (item.isSaved || item.isSaving) return

      // If it's an exact match, mark as saved but don't call mutation
      if (item.analysis.type === 'exact_match') {
        setAnalyses(prev => prev.map((it, i) =>
          i === index ? { ...it, isSaved: true } : it
        ))
        return
      }

      // If we have a suggestion, save it
      if (item.analysis.suggestedInterest) {
        setAnalyses(prev => prev.map((it, i) =>
          i === index ? { ...it, isSaving: true } : it
        ))

        try {
          const suggested = item.analysis.suggestedInterest
          const relationships = item.analysis.relationships

          // Resolve names to IDs
          const resolvedParentIds = (relationships.parentNames || [])
            .map(name => existingInterests.find(i => i.name.toLowerCase() === name.toLowerCase())?._id)
            .filter(Boolean) as Id<'interests'>[]

          const resolvedChildIds = (relationships.childNames || [])
            .map(name => existingInterests.find(i => i.name.toLowerCase() === name.toLowerCase())?._id)
            .filter(Boolean) as Id<'interests'>[]

          await createInterest({
            name: suggested.name,
            slug: suggested.slug,
            description: suggested.description,
            icon: suggested.icon,
            parentInterestIds: resolvedParentIds,
            childInterestIds: resolvedChildIds,
          })

          setAnalyses(prev => prev.map((it, i) =>
            i === index ? { ...it, isSaved: true, isSaving: false } : it
          ))
        } catch (error) {
          console.error('Failed to save interest:', error)
          setAnalyses(prev => prev.map((it, i) =>
            i === index ? {
              ...it,
              isSaving: false,
              status: 'error',
              error: error instanceof Error ? error.message : 'Failed to save to database'
            } : it
          ))
        }
      }
    }
  }

  const getStats = () => {
    const completed = analyses.filter(a => a.status === 'completed')
    const approved = completed.filter(a => a.action === 'approve')
    const rejected = completed.filter(a => a.action === 'reject')
    const errors = analyses.filter(a => a.status === 'error')

    return { completed, approved, rejected, errors }
  }

  const stats = getStats()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Interest Processor</h1>
        <p className="text-muted-foreground">
          AI-powered analysis and categorization of interests from your data sources
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle>Input Data</CardTitle>
            <CardDescription>
              Paste interests directly or upload a text file
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <label className="cursor-pointer">
                  Upload File
                  <input
                    type="file"
                    accept=".txt"
                    onChange={loadFromFile}
                    className="hidden"
                  />
                </label>
              </Button>
              <Button
                onClick={processInterests}
                disabled={isProcessing || !inputText.trim()}
              >
                {isProcessing ? (
                  <>
                    Processing...
                  </>
                ) : (
                  <>
                    Process Interests
                  </>
                )}
              </Button>
            </div>

            <Textarea
              placeholder="Paste interests here, one per line..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={10}
              disabled={isProcessing}
            />

            {isProcessing && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Processing Progress</span>
                  <span>{Math.round(currentProgress)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${currentProgress}%` }}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Processing Statistics</CardTitle>
            <CardDescription>
              Overview of processed interests and actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{analyses.length}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{stats.completed.length}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.approved.length}</div>
                <div className="text-sm text-muted-foreground">Approved</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{stats.rejected.length}</div>
                <div className="text-sm text-muted-foreground">Rejected</div>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Error Rate</span>
                <span className="text-sm font-medium">
                  {analyses.length > 0
                    ? Math.round((stats.errors.length / analyses.length) * 100)
                    : 0}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Approval Rate</span>
                <span className="text-sm font-medium">
                  {stats.completed.length > 0
                    ? Math.round((stats.approved.length / stats.completed.length) * 100)
                    : 0}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      {analyses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Processing Results</CardTitle>
            <CardDescription>
              Review and take action on each analyzed interest
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[600px] overflow-y-auto space-y-4">
              {analyses.map((item, index) => (
                <div
                  key={index}
                  className={`border rounded-lg p-4 space-y-3 ${item.action === 'approve' ? 'border-green-200 bg-green-50' :
                    item.action === 'reject' ? 'border-red-200 bg-red-50' :
                      'border-gray-200'
                    }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="font-medium">{item.input}</span>
                        {item.status === 'completed' && (
                          <Badge className={getTypeColor(item.analysis.type)}>
                            {getTypeLabel(item.analysis.type)}
                          </Badge>
                        )}
                        <Badge variant="outline">
                          {Math.round(item.analysis.confidence)}% confidence
                        </Badge>
                      </div>

                      {item.status === 'processing' && (
                        <div className="flex items-center gap-2 text-blue-600 animate-pulse text-sm">
                          <HugeiconsIcon icon={Loading03Icon} className="size-3 animate-spin" />
                          <span>Analysing... {item.tokenCount !== undefined && `(${item.tokenCount} chunks received)`}</span>
                        </div>
                      )}

                      {item.status === 'completed' && (
                        <div className="space-y-2 text-sm">
                          {item.analysis.matchedInterest && (
                            <div>
                              <span className="font-medium">Matched:</span>{' '}
                              {item.analysis.matchedInterest.name}
                            </div>
                          )}

                          {item.analysis.suggestedInterest && (
                            <div>
                              <span className="font-medium">Suggested:</span>{' '}
                              {item.analysis.suggestedInterest.name}
                              <div className="text-muted-foreground text-xs mt-1">
                                {item.analysis.suggestedInterest.description}
                              </div>
                            </div>
                          )}

                          <div>
                            <span className="font-medium">Reasoning:</span>{' '}
                            {item.analysis.reasoning}
                          </div>

                          {item.analysis.keywords.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {item.analysis.keywords.map((keyword, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {keyword}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {item.status === 'error' && (
                        <div className="text-sm text-red-600">
                          Error: {item.error}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 ml-4">
                      {item.status === 'completed' && (
                        <>
                          <Button
                            size="sm"
                            variant={item.action === 'approve' ? 'default' : 'outline'}
                            onClick={() => handleAction(index, 'approve')}
                            disabled={item.isSaved || item.isSaving}
                            className={item.isSaved ? 'bg-green-600 hover:bg-green-700 text-white border-none' : ''}
                          >
                            {item.isSaving ? (
                              <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
                            ) : item.isSaved ? (
                              <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
                            ) : (
                              <HugeiconsIcon icon={Tick01Icon} className="size-4" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant={item.action === 'reject' ? 'default' : 'outline'}
                            onClick={() => handleAction(index, 'reject')}
                            disabled={item.isSaved || item.isSaving}
                          >
                            <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
