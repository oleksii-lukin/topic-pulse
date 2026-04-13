import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getImageDominantColor, FALLBACK_COLORS } from '../image-color-utils';

// Mock Image and canvas
global.Image = class {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  src: string = '';
  
  constructor() {
    setTimeout(() => {
      if (this.src.includes('valid')) {
        this.onload?.();
      } else {
        this.onerror?.();
      }
    }, 0);
  }
} as unknown as typeof Image;

// Mock document.createElement for canvas
const mockCanvas = {
  width: 100,
  height: 100,
  getContext: vi.fn(() => ({
    drawImage: vi.fn(),
    getImageData: vi.fn((x, y, width, height) => {
      // Mock center sampling - return dark pixels for center, light for edges
      const isCenterSampling = x > 0 && y > 0; // When sampling center area
      const pixels = isCenterSampling ? [
        // Dark blue pixels in center (should result in white text)
        0, 0, 139, 255, 0, 0, 139, 255,
        0, 0, 139, 255, 0, 0, 139, 255,
        // More dark pixels
        ...Array.from({ length: 60 * 60 * 4 - 16 }, () => Math.floor(Math.random() * 100))
      ] : [
        // Light pixels for edges (won't be used in center sampling)
        255, 255, 224, 255, 255, 255, 224, 255,
        255, 255, 224, 255, 255, 255, 224, 255,
        ...Array.from({ length: 100 * 100 * 4 - 16 }, () => 200 + Math.floor(Math.random() * 55))
      ];
      
      return {
        data: new Uint8ClampedArray(pixels)
      };
    })
  }))
};

global.document = {
  createElement: vi.fn(() => mockCanvas)
} as unknown as Document;

describe('image-color-utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should detect dark image and return white text', async () => {
    const result = await getImageDominantColor('valid-dark-image.jpg');
    
    expect(result.textColor).toBe('#ffffff');
    expect(result.shadowColor).toBe('rgba(255, 255, 255, 0.8)');
    expect(result.dominantColor).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('should detect light image and return black text', async () => {
    // Mock a light image by modifying the canvas data for center sampling
    const mockContext = mockCanvas.getContext('2d');
    mockContext.getImageData = vi.fn((x, y, width, height) => {
      // Mock center sampling - return light pixels for center area
      const isCenterSampling = x > 0 && y > 0; // When sampling center area
      const pixels = isCenterSampling ? [
        // Light yellow pixels in center (should result in black text)
        255, 255, 224, 255, 255, 255, 224, 255,
        255, 255, 224, 255, 255, 255, 224, 255,
        // More light pixels
        ...Array.from({ length: 60 * 60 * 4 - 16 }, () => 200 + Math.floor(Math.random() * 55))
      ] : [
        // Dark pixels for edges (won't be used in center sampling)
        0, 0, 139, 255, 0, 0, 139, 255,
        0, 0, 139, 255, 0, 0, 139, 255,
        ...Array.from({ length: 100 * 100 * 4 - 16 }, () => Math.floor(Math.random() * 100))
      ];
      
      return {
        data: new Uint8ClampedArray(pixels)
      };
    });

    const result = await getImageDominantColor('valid-light-image.jpg');
    
    expect(result.textColor).toBe('#000000');
    expect(result.shadowColor).toBe('rgba(0, 0, 0, 0.8)');
    expect(result.dominantColor).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('should handle image load errors gracefully', async () => {
    await expect(getImageDominantColor('invalid-image.jpg')).rejects.toThrow('Failed to load image');
  });

  it('should have proper fallback colors', () => {
    expect(FALLBACK_COLORS.textColor).toBe('#ffffff');
    expect(FALLBACK_COLORS.shadowColor).toBe('rgba(0, 0, 0, 0.8)');
  });
});
