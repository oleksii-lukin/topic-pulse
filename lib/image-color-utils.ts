import chroma from 'chroma-js';

/**
 * Extracts dominant color from an image URL and determines optimal text color
 */
export async function getImageDominantColor(imageUrl: string): Promise<{
  dominantColor: string;
  textColor: string;
  shadowColor: string;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // Handle CORS for external images

    img.onload = () => {
      try {
        // Create canvas to extract image data
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        // Scale down for performance
        const scaleFactor = Math.min(1, 100 / Math.max(img.width, img.height));
        canvas.width = img.width * scaleFactor;
        canvas.height = img.height * scaleFactor;

        // Draw image and extract pixel data
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Only sample the center 50-60% of the image where text appears
        // Remove ~20% from each edge
        const edgeMargin = Math.floor(canvas.width * 0.2);
        const sampleWidth = canvas.width - (edgeMargin * 2);
        const sampleHeight = canvas.height - (edgeMargin * 2);

        const imageData = ctx.getImageData(
          edgeMargin,
          edgeMargin,
          sampleWidth,
          sampleHeight
        );
        const pixels = imageData.data;

        // Sample pixels and find dominant color
        const colorMap: { [key: string]: number } = {};

        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];
          const a = pixels[i + 3];

          // Skip transparent pixels
          if (a < 128) continue;

          // Quantize colors to reduce variations
          const quantizedR = Math.round(r / 32) * 32;
          const quantizedG = Math.round(g / 32) * 32;
          const quantizedB = Math.round(b / 32) * 32;

          const key = `${quantizedR},${quantizedG},${quantizedB}`;
          colorMap[key] = (colorMap[key] || 0) + 1;
        }

        // Find most frequent color
        let maxCount = 0;
        let dominantColor = '128,128,128'; // Default gray

        for (const [color, count] of Object.entries(colorMap)) {
          if (count > maxCount) {
            maxCount = count;
            dominantColor = color;
          }
        }

        const [r, g, b] = dominantColor.split(',').map(Number);
        const hexColor = chroma.rgb(r, g, b).hex();

        // Determine optimal text color based on luminance
        const luminance = chroma(hexColor).luminance();
        const textColor = luminance > 0.5 ? '#000000' : '#ffffff';

        // Create shadow color with transparency
        const shadowColor = luminance > 0.5
          ? 'rgba(0, 0, 0, 0.8)'
          : 'rgba(255, 255, 255, 0.8)';

        console.log(`🖼️ Image Analysis Result for ${imageUrl.split('/').pop()}:`, {
          dominantColor: hexColor,
          luminance: luminance.toFixed(3),
          textColor,
          shadowColor
        });

        resolve({
          dominantColor: hexColor,
          textColor,
          shadowColor
        });
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = (e) => {
      console.error(`❌ Image Analysis: Failed to load image at ${imageUrl}`, e);
      reject(new Error('Failed to load image'));
    };

    img.src = imageUrl;
  });
}

/**
 * Fallback colors for when image analysis fails
 */
export const FALLBACK_COLORS = {
  textColor: '#ffffff',
  shadowColor: 'rgba(0, 0, 0, 0.8)'
};

/**
 * CSS utility class for enhanced text styling with border and shadows
 */
export const getTextShadowClass = (textColor: string, shadowColor: string) => {
  const borderColor = getOppositeColor(textColor);

  return {
    // Text border/outline - use opposite color for maximum contrast
    WebkitTextStroke: `1px ${borderColor}`,
    textStroke: `1px ${borderColor}`,

    // Multiple layered shadows for depth and readability
    textShadow: `
      /* Border/outline effect with opposite color */
      -1px -1px 0 ${borderColor},
      1px -1px 0 ${borderColor},
      -1px 1px 0 ${borderColor},
      1px 1px 0 ${borderColor},
      
      /* Soft shadows below the border */
      0 1px 2px ${shadowColor},
      0 2px 4px ${shadowColor},
      0 4px 8px ${shadowColor},
      0 8px 16px ${shadowColor},
      
      /* Additional depth shadow */
      2px 2px 4px rgba(0, 0, 0, 0.3)
    `,

    // Ensure text rendering is optimized
    textRendering: 'optimizeLegibility',
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale'
  };
};

/**
 * Approximate hex color from Tailwind class
 */
export const resolveTailwindToHex = (className: string): string => {
  if (!className) return '#ffffff';

  const colorMap: Record<string, string> = {
    blue: '#3b82f6',
    red: '#ef4444',
    green: '#22c55e',
    yellow: '#eab308',
    purple: '#a855f7',
    orange: '#f97316',
    pink: '#ec4899',
    indigo: '#6366f1',
    gray: '#6b7280',
    zinc: '#71717a',
    neutral: '#737373',
    slate: '#64748b'
  };

  const matchedColor = Object.keys(colorMap).find(key => className.includes(key));
  return matchedColor ? colorMap[matchedColor] : '#ffffff';
};

/**
 * Get complementary color (180 degree hue shift)
 */
export const getComplementaryColor = (color: string): string => {
  if (!color || !chroma.valid(color)) return '#ffffff';
  return chroma(color).set('hsl.h', (chroma(color).get('hsl.h') + 180) % 360).hex();
};

/**
 * Get opposite contrast color (black or white) based on luminance
 */
export const getOppositeColor = (color: string): string => {
  if (!color) return '#000000';

  // Resolve Tailwind classes (bg- or text-)
  if (color.startsWith('bg-') || color.startsWith('text-')) {
    // If it's a muted/opacity version (e.g., bg-blue-500/20), it's likely light
    if (color.includes('/')) {
      const opacityMatch = color.match(/\/(\d+)/);
      if (opacityMatch) {
        const opacity = parseInt(opacityMatch[1]);
        if (opacity < 40) return '#000000'; // Light background -> black text
      }
    }

    const hex = resolveTailwindToHex(color);
    return chroma(hex).luminance() > 0.5 ? '#000000' : '#ffffff';
  }

  if (!chroma.valid(color)) return '#000000';
  return chroma(color).luminance() > 0.5 ? '#000000' : '#ffffff';
};

/**
 * Convert color value to CSS background style
 * Handles both Tailwind classes and hex/rgb colors
 */
export const getBackgroundStyle = (color: string): string => {
  if (!color) return 'bg-gray-100/30';
  
  // Handle Tailwind background classes
  if (color.startsWith('bg-') && !color.includes('[')) {
    return color;
  }
  
  // Handle hex colors with text-[#hex] format
  if (color.startsWith('text-[#') && color.endsWith(']')) {
    const hex = color.slice(6, -1); // Extract hex from text-[#hex]
    return `bg-[${hex}]/30`;
  }
  
  // Handle direct hex colors
  if (color.startsWith('#')) {
    return `bg-[${color}]/30`;
  }
  
  // Handle rgb colors
  if (color.startsWith('rgb')) {
    return `bg-[${color}]/30`;
  }
  
  // Default fallback
  return 'bg-gray-100/30';
};

/**
 * Generate background color from text color for better contrast
 * Similar to how Tailwind semantic colors work (text-red-600 -> bg-red-600/30)
 */
export const generateBackgroundFromText = (textColor: string): string => {
  if (!textColor) return 'bg-gray-100/30';
  
  // Handle Tailwind text classes
  if (textColor.startsWith('text-') && !textColor.includes('[')) {
    const colorName = textColor.replace('text-', '');
    return `bg-${colorName}/30`;
  }
  
  // Handle hex colors with text-[#hex] format
  if (textColor.startsWith('text-[#') && textColor.endsWith(']')) {
    const hex = textColor.slice(6, -1);
    return `bg-[${hex}]/30`;
  }
  
  // Handle direct hex colors
  if (textColor.startsWith('#')) {
    return `bg-[${textColor}]/30`;
  }
  
  // Handle rgb colors
  if (textColor.startsWith('rgb')) {
    return `bg-[${textColor}]/30`;
  }
  
  // Default fallback
  return 'bg-gray-100/30';
};

/**
 * Get inline background style for arbitrary colors
 * Use this when Tailwind classes don't work for custom colors
 */
export const getBackgroundInlineStyle = (color: string): React.CSSProperties => {
  if (!color) return {};
  
  // Handle bg-[#hex]/opacity format
  if (color.startsWith('bg-[#') && color.includes(']/')) {
    const match = color.match(/bg-\[#([a-fA-F0-9]+)\]\/(\d+)/);
    if (match) {
      const [, hex, opacity] = match;
      return {
        backgroundColor: `#${hex}${Math.round((parseInt(opacity) / 100) * 255).toString(16).padStart(2, '0')}`,
      };
    }
  }
  
  // Handle bg-[#hex] format
  if (color.startsWith('bg-[#') && color.endsWith(']')) {
    const hex = color.slice(5, -1);
    return {
      backgroundColor: `#${hex}30`, // Add 30 for ~30% opacity
    };
  }
  
  return {};
};

/**
 * Convert color value to CSS text style
 * Handles both Tailwind classes and hex/rgb colors
 */
export const getTextStyle = (color: string): string => {
  if (!color) return '';
  
  // Handle Tailwind text classes
  if (color.startsWith('text-') && !color.includes('[')) {
    return color;
  }
  
  // Handle hex colors with text-[#hex] format
  if (color.startsWith('text-[#') && color.endsWith(']')) {
    return color;
  }
  
  // Handle direct hex colors
  if (color.startsWith('#')) {
    return `text-[${color}]`;
  }
  
  // Handle rgb colors
  if (color.startsWith('rgb')) {
    return `text-[${color}]`;
  }
  
  // Default fallback
  return '';
};

/**
 * Get inline text style for arbitrary colors
 * Use this when Tailwind classes don't work for custom colors
 */
export const getTextInlineStyle = (color: string): React.CSSProperties => {
  if (!color) return {};
  
  // Handle text-[#hex] format
  if (color.startsWith('text-[#') && color.endsWith(']')) {
    const hex = color.slice(6, -1); // This already includes the #
    return { color: hex };
  }
  
  // Handle direct hex colors
  if (color.startsWith('#')) {
    return { color: color };
  }
  
  // Handle rgb colors
  if (color.startsWith('rgb')) {
    return { color: color };
  }
  
  return {};
};

/**
 * Generate inline styles for text with border and shadows
 */
export const getTextStyles = (textColor: string, shadowColor: string) => {
  const borderColor = getOppositeColor(textColor);

  return {
    color: textColor,

    // Text border/outline - use opposite color for maximum contrast
    WebkitTextStroke: `1px ${borderColor}`,
    textStroke: `1px ${borderColor}`,

    // Layered shadows: border + depth shadows
    textShadow: `
      /* Border shadows with opposite color */
      -1px -1px 0 ${borderColor},
      1px -1px 0 ${borderColor},
      -1px 1px 0 ${borderColor},
      1px 1px 0 ${borderColor},
      
      /* Soft shadows below the border */
      0 1px 2px ${shadowColor},
      0 2px 4px ${shadowColor},
      0 4px 8px ${shadowColor},
      0 8px 16px ${shadowColor},
      
      /* Additional depth shadow */
      2px 2px 4px rgba(0, 0, 0, 0.3)
    `.trim(),

    // Optimization
    textRendering: 'optimizeLegibility' as const,
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale'
  };
};
