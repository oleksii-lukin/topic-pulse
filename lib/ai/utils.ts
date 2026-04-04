import { generateText, streamText } from 'ai'
import { createAIModel, getRuntimeAIConfig } from './config'

export interface AIResponse {
  text: string
  success: boolean
  error?: string
}

export async function generateAIResponse(prompt: string): Promise<AIResponse> {
  try {
    const config = await getRuntimeAIConfig()

    if (!config.enabled) {
      return {
        text: '',
        success: false,
        error: 'AI features are disabled'
      }
    }

    const model = createAIModel(config.defaultProvider)

    const result = await generateText({
      model,
      prompt,
      maxTokens: (config.defaultProvider.maxTokens || 1000) as any,
      temperature: config.defaultProvider.temperature || 0.7,
    } as any)

    return {
      text: result.text,
      success: true,
    }
  } catch (error) {
    console.error('AI generation error:', error)
    return {
      text: '',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

export async function streamAIAnalysis(prompt: string) {
  const config = await getRuntimeAIConfig()

  if (!config.enabled) {
    throw new Error('AI features are disabled')
  }

  const model = createAIModel(config.defaultProvider)

  return streamText({
    model,
    prompt,
    maxTokens: (config.defaultProvider.maxTokens || 2000) as any,
    temperature: 0, // Lower temperature for more consistent JSON
  } as any)
}
