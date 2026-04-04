import { describe, it, expect, vi, beforeEach } from 'vitest';
import { testLMStudioConnection, fetchLMStudioModels } from '../ai-utils';

// Mock fetch
global.fetch = vi.fn();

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
      (fetch as any).mockResolvedValue(mockResponse);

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
      (fetch as any).mockResolvedValue(mockResponse);

      const result = await testLMStudioConnection('http://localhost:1234/v1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('HTTP 500: Internal Server Error');
    });

    it('should use custom API key when provided', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({ choices: [{ message: { content: 'OK' } }] }),
      };
      (fetch as any).mockResolvedValue(mockResponse);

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
      (fetch as any).mockResolvedValue(mockResponse);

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
      (fetch as any).mockResolvedValue(mockResponse);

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
      (fetch as any).mockResolvedValue(mockResponse);

      const result = await fetchLMStudioModels('http://localhost:1234/v1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid API key');
    });
  });
});
