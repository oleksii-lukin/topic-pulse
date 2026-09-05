import { createOpenAI } from '@ai-sdk/openai'
import { createAnthropic } from '@ai-sdk/anthropic'
import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { getSettings } from '@/lib/settings'

export interface AIProvider {
  name: string
  type: 'lm-studio' | 'openai' | 'anthropic' | 'openrouter'
  apiKey?: string
  baseURL?: string
  model: string
  maxTokens?: number
  temperature?: number
}

export interface AIConfig {
  enabled: boolean
  defaultProvider: AIProvider
  providers: AIProvider[]
  streamResponses: boolean
}



export function createAIModel(provider: AIProvider): any {
  switch (provider.type) {
    case 'lm-studio': {
      let baseURL = provider.baseURL?.trim()
      if (!baseURL) {
        throw new Error('LM Studio URL is missing in AI settings.')
      }
      if (baseURL.endsWith('/')) {
        baseURL = baseURL.slice(0, -1)
      }
      if (!baseURL.includes('/v1') && !baseURL.includes('/api/v1')) {
        baseURL = `${baseURL}/v1`
      }

      const apiKey = provider.apiKey || 'lm-studio'

      const openai = createOpenAI({
        baseURL: baseURL,
        apiKey: apiKey,
        compatibility: 'strict', // Enables token counts in stream for LM Studio
      } as any)

      return openai(provider.model || 'auto')
    }

    case 'openai': {
      const apiKey = provider.apiKey || process.env.OPENAI_API_KEY
      if (!apiKey) {
        throw new Error('OpenAI API key is missing. Please provide it in the AI settings or as OPENAI_API_KEY environment variable.')
      }
      return createOpenAI({
        apiKey,
        baseURL: provider.baseURL,
      })(provider.model)
    }

    case 'anthropic': {
      const apiKey = provider.apiKey || process.env.ANTHROPIC_API_KEY
      if (!apiKey) {
        throw new Error('Anthropic API key is missing. Please provide it in the AI settings or as ANTHROPIC_API_KEY environment variable.')
      }
      return createAnthropic({
        apiKey,
      })(provider.model)
    }

    case 'openrouter': {
      const apiKey = provider.apiKey || process.env.OPENROUTER_API_KEY
      if (!apiKey) {
        throw new Error('OpenRouter API key is missing. Please provide it in the AI settings or as OPENROUTER_API_KEY environment variable.')
      }
      if (!provider.model) {
        throw new Error('OpenRouter model is missing in AI settings.')
      }
      const openrouter = createOpenAICompatible({
        name: 'openrouter',
        baseURL: 'https://openrouter.ai/api/v1',
        apiKey,
      })
      return openrouter(provider.model)
    }

    default:
      throw new Error(`Unsupported AI provider: ${provider.type}`)
  }
}

export async function getAISettings(): Promise<Record<string, unknown>> {
  try {
    const settings = await getSettings('ai')
    if (!settings || Object.keys(settings).length === 0) {
      throw new Error('AI settings are empty or not configured in the database.')
    }
    return settings
  } catch (error) {
    console.error('Failed to fetch AI settings:', error)
    throw error
  }
}

export async function getRuntimeAIConfig(): Promise<AIConfig> {
  const settings = await getAISettings()

  const defaultProviderType = (settings['llm-provider'] as string)
  if (!defaultProviderType) {
    throw new Error('Default AI provider is not configured.')
  }

  const providers: AIProvider[] = [
    {
      name: 'LM Studio',
      type: 'lm-studio',
      baseURL: (settings['lm-studio-url'] as string),
      model: (settings['lm-studio-model'] as string),
      apiKey: (settings['lm-studio-api-key'] as string) || undefined,
    },
    {
      name: 'OpenAI',
      type: 'openai',
      baseURL: (settings['openai-base-url'] as string),
      model: (settings['openai-model'] as string),
      apiKey: (settings['openai-api-key'] as string) || undefined,
    },
    {
      name: 'Claude',
      type: 'anthropic',
      model: (settings['anthropic-model'] as string),
      apiKey: (settings['anthropic-api-key'] as string) || undefined,
    },
    {
      name: 'OpenRouter',
      type: 'openrouter',
      model: (settings['openrouter-model'] as string),
      apiKey: (settings['openrouter-api-key'] as string) || undefined,
    },
  ]

  const defaultProvider = providers.find(p => p.type === defaultProviderType)
  if (!defaultProvider) {
    throw new Error(`Configured default provider "${defaultProviderType}" was not found in provider list.`)
  }

  return {
    enabled: (settings['ai-enabled'] as boolean) ?? true,
    defaultProvider,
    providers,
    streamResponses: (settings['ai-stream-responses'] as boolean) ?? true,
  }
}
