import { fetchQuery } from 'convex/nextjs'
import { api } from '@/convex/_generated/api'
import { auth } from '@clerk/nextjs/server'

export async function getSettings(category?: string) {
  try {
    const { getToken } = await auth()
    const token = await getToken()

    // In server environment, we must provide the identity token for protected queries
    const settings = await fetchQuery(
      api.admin.getAdminSettings,
      {},
      token ? { token } : undefined
    )

    // Convert array of settings to key-value object
    const settingsMap: Record<string, unknown> = {}
    settings.forEach((setting) => {
      // For AI category, look for keys that start with AI-related prefixes
      if (!category || isAISetting(setting.key, category)) {
        settingsMap[setting.key] = setting.value
      }
    })

    return settingsMap
  } catch (error) {
    console.error('Error fetching settings:', error)
    throw new Error('Failed to fetch settings')
  }
}

export async function getSetting(key: string, category?: string) {
  try {
    const settings = await fetchQuery(api.admin.getAdminSettings)

    const setting = settings.find(s => s.key === key)

    if (!setting) {
      throw new Error(`Setting not found: ${key}`)
    }

    return setting.value
  } catch (error) {
    console.error('Error fetching setting:', error)
    throw new Error(`Failed to fetch setting: ${key}`)
  }
}

// Helper function to determine if a setting belongs to a category
function isAISetting(key: string, category: string): boolean {
  if (category === 'ai') {
    const aiKeys = [
      'ai-enabled',
      'llm-provider',
      'ai-stream-responses',
      'ai-max-tokens',
      'ai-temperature',
      'lm-studio-url',
      'lm-studio-model',
      'lm-studio-api-key',
      'openai-api-key',
      'openai-base-url',
      'openai-model',
      'anthropic-api-key',
      'anthropic-model',
      'openrouter-api-key',
      'openrouter-model',
      'groq-api-key',
      'groq-model',
      'together-api-key',
      'together-model',
    ]
    return aiKeys.includes(key)
  }

  // For other categories, you could add more logic here
  return false
}
