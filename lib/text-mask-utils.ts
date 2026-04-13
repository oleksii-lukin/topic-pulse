/**
 * Text Mask Utilities
 * 
 * Provides utilities for applying background masks to date and day text
 * for enhanced visual separation and styling.
 */

import { getOppositeColor } from './image-color-utils';

export const TEXT_MASKS = {
  date: '/masks/date-mask.png',
  day: '/masks/day-mask.png'
};

export interface TextMaskStyles {
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
  padding?: string;
  borderRadius?: string;
  minWidth?: string;
  minHeight?: string;
  WebkitMaskImage?: string;
  WebkitMaskSize?: string;
  WebkitMaskPosition?: string;
  WebkitMaskRepeat?: string;
  maskImage?: string;
  maskSize?: string;
  maskPosition?: string;
  maskRepeat?: string;
  WebkitBackgroundClip?: string;
  backgroundClip?: string;
  position?: 'relative';
  display?: 'inline-block';
}

/**
 * Generate styles for applying a background mask to text
 */
export const getTextMaskStyles = (maskType: 'date' | 'day', backgroundColor?: string): TextMaskStyles => {
  // Use day-mask for all text elements
  const maskUrl = TEXT_MASKS.day; // Always use day mask
  const baseStyles = {
    backgroundColor: backgroundColor || '#ff0000', // Use dynamic background color
    padding: '8px', // Larger padding to make mask area bigger
    WebkitMaskImage: `url(${maskUrl})`,
    WebkitMaskSize: 'contain',
    WebkitMaskPosition: 'center',
    WebkitMaskRepeat: 'no-repeat',
    maskImage: `url(${maskUrl})`,
    maskSize: 'contain',
    maskPosition: 'center',
    maskRepeat: 'no-repeat'
  };

  return baseStyles;
};

/**
 * Generate enhanced text styles with mask background
 */
export const getEnhancedTextStyles = (
  maskType: 'date' | 'day',
  imageContrastColor: string,
  shadowColor: string,
  holidayBackgroundColor?: string
) => {
  // The imageContrastColor is already calculated (via useImageColor) to be 
  // high contrast against the image (e.g., white on dark, black on light).
  // We use THIS color for the SVG mask background.
  const maskBgColor = imageContrastColor;

  const maskStyles = getTextMaskStyles(maskType, maskBgColor);

  // The actual text color should then be the opposite of the mask color 
  // for maximum readability inside the mask.
  const actualTextColor = getOppositeColor(maskBgColor);

  // Border color for the text itself
  const borderColor = imageContrastColor; // Same as mask background for subtle outline

  return {
    ...maskStyles,
    color: actualTextColor,
    WebkitTextStroke: `0.5px ${borderColor}`,
    textStroke: `0.5px ${borderColor}`,
    textShadow: `
      -0.5px -0.5px 0 ${borderColor},
      0.5px -0.5px 0 ${borderColor},
      -0.5px 0.5px 0 ${borderColor},
      0.5px 0.5px 0 ${borderColor},
      0 1px 2px ${shadowColor},
      0 2px 4px rgba(0,0,0,0.3)
    `.trim(),
    textRendering: 'optimizeLegibility' as const,
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
    fontWeight: '900',
    letterSpacing: '0.05em'
  } as React.CSSProperties;
};

/**
 * Mask dimensions for reference
 */
export const MASK_DIMENSIONS = {
  date: {
    width: 100,
    height: 50,
    description: "Date text mask (e.g., '25', '12')"
  },
  day: {
    width: 80,
    height: 40,
    description: "Day name mask (e.g., 'MON', 'TUE')"
  }
};

/**
 * Usage examples and documentation
 */
export const MASK_USAGE_EXAMPLES = {
  dateText: {
    purpose: "Background mask for date numbers",
    currentFile: "public/masks/date-mask.png (100x50 transparent)",
    replaceWith: "Decorative background for date numbers",
    suggestedStyles: "Rounded rectangles, circles, or holiday-themed shapes"
  },

  dayText: {
    purpose: "Background mask for day names",
    currentFile: "public/masks/day-mask.png (80x40 transparent)",
    replaceWith: "Decorative background for day abbreviations",
    suggestedStyles: "Banners, badges, or day-specific icons"
  }
};

/**
 * Implementation guide for replacing masks
 */
export const REPLACEMENT_GUIDE = {
  steps: [
    "Create new PNG files with the same dimensions",
    "Maintain transparency for areas outside the mask shape",
    "Use solid colors or gradients inside the mask shape",
    "Replace files in public/masks/ directory",
    "The masks will be automatically applied to text"
  ],

  designTips: [
    "Keep contrast high for readability",
    "Consider holiday themes for seasonal appeal",
    "Test with both light and dark backgrounds",
    "Ensure mask shapes don't obscure text completely"
  ],

  technicalNotes: {
    format: "PNG with transparency support",
    dimensions: "date-mask.png: 100x50px, day-mask.png: 80x40px",
    colorMode: "RGB with alpha channel",
    optimization: "Keep file sizes small for performance"
  }
};
