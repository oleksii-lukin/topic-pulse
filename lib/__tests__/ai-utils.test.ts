import { describe, it, expect, vi, beforeEach } from 'vitest';
import { testLMStudioConnection, fetchLMStudioModels, testOpenRouterConnection, fetchOpenRouterFreeModels } from '../ai-utils';

// Mock fetch
global.fetch = vi.fn();
const fetchMock = global.fetch as unknown as ReturnType<typeof vi.fn>;

describe('AI Utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('testLMStudioConnection', () => {
    it('should return success on valid connection', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({ choices: [{ message: { content: 'OK' } }] }),
      };
      fetchMock.mockResolvedValue(mockResponse);

      const result = await testLMStudioConnection('http://localhost:1234/v1');

      expect(result.success).toBe(true);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:1234/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer lm-studio',
          }),
        })
      );
    });

    it('should handle connection errors', async () => {
      const mockResponse = {
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      };
      fetchMock.mockResolvedValue(mockResponse);

      const result = await testLMStudioConnection('http://localhost:1234/v1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('HTTP 500: Internal Server Error');
    });

    it('should use custom API key when provided', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({ choices: [{ message: { content: 'OK' } }] }),
      };
      fetchMock.mockResolvedValue(mockResponse);

      await testLMStudioConnection('http://localhost:1234/v1', 'custom-key');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:1234/v1/chat/completions',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer custom-key',
          }),
        })
      );
    });
  });

  describe('fetchLMStudioModels', () => {
    it('should return models list on success', async () => {
      const mockModels = [
        { id: 'llama-3.2-3b', object: 'model' },
        { id: 'llama-3.2-8b', object: 'model' },
      ];
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({ data: mockModels }),
      };
      fetchMock.mockResolvedValue(mockResponse);

      const result = await fetchLMStudioModels('http://localhost:1234/v1');

      expect(result.success).toBe(true);
      expect(result.models).toEqual(['llama-3.2-3b', 'llama-3.2-8b']);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:1234/v1/models',
        expect.objectContaining({
          method: 'GET',
          headers: {
            'Authorization': 'Bearer lm-studio',
          },
        })
      );
    });

    it('should return models list sorted alphabetically', async () => {
      const mockModels = [
        { id: 'z-model', object: 'model' },
        { id: 'a-model', object: 'model' },
        { id: 'm-model', object: 'model' },
      ];
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({ data: mockModels }),
      };
      fetchMock.mockResolvedValue(mockResponse);

      const result = await fetchLMStudioModels('http://localhost:1234/v1');

      expect(result.success).toBe(true);
      expect(result.models).toEqual(['a-model', 'm-model', 'z-model']);
    });

    it('should handle API errors', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          error: { message: 'Invalid API key', type: 'authentication_error' }
        }),
      };
      fetchMock.mockResolvedValue(mockResponse);

      const result = await fetchLMStudioModels('http://localhost:1234/v1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid API key');
    });
  });

  describe('testOpenRouterConnection', () => {
    it('should return success and probe the selected model', async () => {
      const modelsResponse = { ok: true, json: vi.fn().mockResolvedValue({ data: [] }) };
      const chatResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({ id: 'gen-1', choices: [{ message: { content: 'OK' } }] }),
      };
      fetchMock
        .mockResolvedValueOnce(modelsResponse)
        .mockResolvedValueOnce(chatResponse);

      const result = await testOpenRouterConnection('or-key', 'minimax/minimax-m3:free');

      expect(result.success).toBe(true);
      expect(result.warning).toBeUndefined();

      // First call: model-independent credential check via the models endpoint
      expect(fetch).toHaveBeenNthCalledWith(1, 'https://openrouter.ai/api/v1/models', expect.objectContaining({
        method: 'GET',
        headers: { 'Authorization': 'Bearer or-key' },
      }));

      // Second call: chat probe uses the SELECTED model, not a hardcoded one
      expect(fetch).toHaveBeenNthCalledWith(2, 'https://openrouter.ai/api/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('"model":"minimax/minimax-m3:free"'),
        })
      );
    });

    it('should return success with warning when the model is unavailable (404)', async () => {
      const modelsResponse = { ok: true, json: vi.fn().mockResolvedValue({ data: [] }) };
      const chatResponse = {
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: vi.fn().mockResolvedValue({
          error: { message: 'This model is unavailable for free.' }
        }),
      };
      fetchMock
        .mockResolvedValueOnce(modelsResponse)
        .mockResolvedValueOnce(chatResponse);

      const result = await testOpenRouterConnection('or-key', 'minimax/minimax-m3:free');

      expect(result.success).toBe(true);
      expect(result.warning).toContain('minimax/minimax-m3:free');
      expect(result.warning).toContain('unavailable');
    });

    it('should return success with warning when rate-limited (429)', async () => {
      const modelsResponse = { ok: true, json: vi.fn().mockResolvedValue({ data: [] }) };
      const chatResponse = { ok: false, status: 429, statusText: 'Too Many Requests' };
      fetchMock
        .mockResolvedValueOnce(modelsResponse)
        .mockResolvedValueOnce(chatResponse);

      const result = await testOpenRouterConnection('or-key', 'minimax/minimax-m3:free');

      expect(result.success).toBe(true);
      expect(result.warning).toContain('429');
    });

    it('should return success without a chat probe when no model is selected', async () => {
      const modelsResponse = { ok: true, json: vi.fn().mockResolvedValue({ data: [] }) };
      fetchMock.mockResolvedValueOnce(modelsResponse);

      const result = await testOpenRouterConnection('or-key');

      expect(result.success).toBe(true);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith('https://openrouter.ai/api/v1/models', expect.anything());
    });

    it('should require an API key', async () => {
      const result = await testOpenRouterConnection('');

      expect(result.success).toBe(false);
      expect(result.error).toBe('OpenRouter API key is required.');
      expect(fetch).not.toHaveBeenCalled();
    });

    it('should fail when the API key is invalid (models endpoint 401)', async () => {
      const modelsResponse = { ok: false, status: 401, statusText: 'Unauthorized' };
      fetchMock.mockResolvedValueOnce(modelsResponse);

      const result = await testOpenRouterConnection('bad-key', 'minimax/minimax-m3:free');

      expect(result.success).toBe(false);
      expect(result.error).toBe('HTTP 401: Unauthorized');
      expect(fetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('fetchOpenRouterFreeModels', () => {
    const mockModels = [
      { id: 'google/gemma-4-26b-a4b-it:free', architecture: { output_modalities: ['text'] }, expiration_date: null },
      { id: 'openrouter/free', architecture: { output_modalities: ['text'] }, expiration_date: null },
      { id: 'minimax/minimax-m3:free', architecture: { output_modalities: ['text'] }, expiration_date: null },
      { id: 'dots-studio/dots-3-note-preview:free', architecture: { output_modalities: ['text'] }, expiration_date: '2026-09-30' },
      { id: 'openai/gpt-4o', architecture: { output_modalities: ['text'] }, pricing: { prompt: '0.00001', completion: '0.00003' } },
      { id: 'google/lyria-3-pro-preview', architecture: { output_modalities: ['text'] }, pricing: { prompt: '0', completion: '0' } },
      { id: 'some/image-model', architecture: { output_modalities: ['image'] }, expiration_date: null },
    ];

    it('should return live free chat models (with or without an API key)', async () => {
      const mockResponse = { ok: true, json: vi.fn().mockResolvedValue({ data: mockModels }) };
      fetchMock.mockResolvedValue(mockResponse);

      const result = await fetchOpenRouterFreeModels();

      expect(result.success).toBe(true);
      expect(result.models).toEqual([
        'google/gemma-4-26b-a4b-it:free',
        'minimax/minimax-m3:free',
        'openrouter/free',
      ]);
      // Models endpoint is public; no authorization header when no key is passed
      expect(fetch).toHaveBeenCalledWith('https://openrouter.ai/api/v1/models', expect.objectContaining({
        method: 'GET',
        headers: {},
      }));
    });

    it('should send the bearer header when an API key is provided', async () => {
      const mockResponse = { ok: true, json: vi.fn().mockResolvedValue({ data: mockModels }) };
      fetchMock.mockResolvedValue(mockResponse);

      await fetchOpenRouterFreeModels('or-key');

      expect(fetch).toHaveBeenCalledWith('https://openrouter.ai/api/v1/models', expect.objectContaining({
        headers: { 'Authorization': 'Bearer or-key' },
      }));
    });

    it('should handle API errors', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          error: { message: 'Invalid API key', type: 'authentication_error' }
        }),
      };
      fetchMock.mockResolvedValue(mockResponse);

      const result = await fetchOpenRouterFreeModels('bad-key');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid API key');
    });

    it('should handle HTTP errors', async () => {
      const mockResponse = { ok: false, status: 429, statusText: 'Too Many Requests' };
      fetchMock.mockResolvedValue(mockResponse);

      const result = await fetchOpenRouterFreeModels('or-key');

      expect(result.success).toBe(false);
      expect(result.error).toBe('HTTP 429: Too Many Requests');
    });
  });
});
