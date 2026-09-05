export interface AIConnectionTest {
  success: boolean;
  error?: string;
  warning?: string;
}

export interface AIModel {
  id: string;
  object: string;
  created?: number;
  owned_by?: string;
}

export interface AIModelsResponse {
  data: AIModel[];
  object: string;
  error?: {
    message: string;
    type: string;
  };
}

interface OpenRouterModel {
  id: string;
  expiration_date?: string | null;
  pricing?: {
    prompt?: string | number;
    completion?: string | number;
  };
  architecture?: {
    output_modalities?: string[];
  };
}

interface OpenRouterModelsResponse {
  data?: OpenRouterModel[];
  error?: {
    message: string;
  };
}

export async function testLMStudioConnection(
  baseUrl: string,
  apiKey?: string,
): Promise<AIConnectionTest> {
  try {
    // Normalize URL: Ensure it ends with /v1 for LM Studio if no path is provided
    let normalizedUrl = baseUrl.trim();
    if (normalizedUrl.endsWith('/')) {
      normalizedUrl = normalizedUrl.slice(0, -1);
    }
    if (!normalizedUrl.includes('/v1') && !normalizedUrl.includes('/api/v1')) {
      normalizedUrl = `${normalizedUrl}/v1`;
    }

    console.log('Testing LM Studio connection to:', `${normalizedUrl}/chat/completions`);

    // Test with a simple completion request
    const response = await fetch(`${normalizedUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey || 'lm-studio'}`,
      },
      body: JSON.stringify({
        model: 'auto',
        messages: [{ role: 'user', content: 'Respond with just OK.' }],
        max_tokens: 5,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message || 'Unknown error');
    }

    // Verify it's a real response, not just a 200 from an "unexpected endpoint"
    if (!data.choices && !data.id) {
      throw new Error('Invalid response from server. Check if the URL is correct (usually ends in /v1)');
    }

    return { success: true };
  } catch (error) {
    console.error('LM Studio connection test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function fetchLMStudioModels(
  baseUrl: string,
  apiKey?: string,
): Promise<{ success: boolean; models?: string[]; error?: string }> {
  try {
    // Normalize URL
    let normalizedUrl = baseUrl.trim();
    if (normalizedUrl.endsWith('/')) {
      normalizedUrl = normalizedUrl.slice(0, -1);
    }
    if (!normalizedUrl.includes('/v1') && !normalizedUrl.includes('/api/v1')) {
      normalizedUrl = `${normalizedUrl}/v1`;
    }

    const response = await fetch(`${normalizedUrl}/models`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey || 'lm-studio'}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data: AIModelsResponse = await response.json();

    if (data.error) {
      throw new Error(data.error.message || 'Unknown error');
    }

    // Verify it's a real models response
    if (!data.data || !Array.isArray(data.data)) {
      throw new Error('Invalid response from server. No models found.');
    }

    const models = (data.data?.map(model => model.id) || []).sort((a, b) => a.localeCompare(b));

    return { success: true, models };
  } catch (error) {
    console.error('Failed to fetch LM Studio models:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function testOpenRouterConnection(
  apiKey: string,
  model?: string,
): Promise<AIConnectionTest> {
  try {
    if (!apiKey) {
      throw new Error('OpenRouter API key is required.');
    }

    // Validate connection + credentials via the models endpoint (model-independent).
    const modelsResponse = await fetch('https://openrouter.ai/api/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    if (!modelsResponse.ok) {
      throw new Error(`HTTP ${modelsResponse.status}: ${modelsResponse.statusText}`);
    }

    // Best-effort: probe the selected model with a tiny chat completion.
    if (model) {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: 'Respond with just OK.' }],
          max_tokens: 5,
        }),
      });

      if (response.status === 404) {
        const data = await response.json().catch(() => null);
        return {
          success: true,
          warning: `Connection OK, but model "${model}" is currently unavailable: ${data?.error?.message || 'Model not found'}. Pick another model and refresh the list.`,
        };
      }

      if (response.status === 429 || response.status >= 500) {
        return {
          success: true,
          warning: `Connection OK, but model "${model}" is currently rate-limited or unavailable (HTTP ${response.status}). Try again shortly.`,
        };
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message || 'Unknown error');
      }

      if (!data.choices && !data.id) {
        throw new Error('Invalid response from OpenRouter.');
      }
    }

    return { success: true };
  } catch (error) {
    console.error('OpenRouter connection test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function fetchOpenRouterFreeModels(
  apiKey?: string,
): Promise<{ success: boolean; models?: string[]; error?: string }> {
  try {
    const headers: Record<string, string> = {};
    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    const response = await fetch('https://openrouter.ai/api/v1/models', {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data: OpenRouterModelsResponse = await response.json();

    if (data.error) {
      throw new Error(data.error.message || 'Unknown error');
    }

    if (!data.data || !Array.isArray(data.data)) {
      throw new Error('Invalid response from server. No models found.');
    }

    const models = data.data
      .filter((model) => {
        // Exclude deprecated models
        if (model.expiration_date) {
          return false;
        }
        // Only chat-able text-output models
        const output = model.architecture?.output_modalities || [];
        if (!output.includes('text')) {
          return false;
        }
        // ":free" variants or the OpenRouter free router
        return model.id.endsWith(':free') || model.id === 'openrouter/free';
      })
      .map((model) => model.id)
      .sort((a, b) => a.localeCompare(b));

    return { success: true, models };
  } catch (error) {
    console.error('Failed to fetch OpenRouter free models:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
