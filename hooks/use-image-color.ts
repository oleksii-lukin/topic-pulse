import { useState, useEffect, useCallback } from 'react';
import { getImageDominantColor, FALLBACK_COLORS } from '@/lib/image-color-utils';

interface ImageColorResult {
  textColor: string;
  shadowColor: string;
  dominantColor: string;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook to analyze image colors and determine optimal text styling
 */
export function useImageColor(imageUrl: string | null | undefined): ImageColorResult {
  const [textColor, setTextColor] = useState(FALLBACK_COLORS.textColor);
  const [shadowColor, setShadowColor] = useState(FALLBACK_COLORS.shadowColor);
  const [dominantColor, setDominantColor] = useState('#808080');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeImage = useCallback(async (url: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await getImageDominantColor(url);
      setTextColor(result.textColor);
      setShadowColor(result.shadowColor);
      setDominantColor(result.dominantColor);
    } catch (err) {
      console.warn('Failed to analyze image color:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      // Use fallback colors
      setTextColor(FALLBACK_COLORS.textColor);
      setShadowColor(FALLBACK_COLORS.shadowColor);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (imageUrl) {
      analyzeImage(imageUrl);
    } else {
      // Reset to fallback when no image
      setTextColor(FALLBACK_COLORS.textColor);
      setShadowColor(FALLBACK_COLORS.shadowColor);
      setDominantColor('#808080');
      setIsLoading(false);
      setError(null);
    }
  }, [imageUrl, analyzeImage]);

  return {
    textColor,
    shadowColor,
    dominantColor,
    isLoading,
    error
  };
}
