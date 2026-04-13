/**
 * Demonstration of center sampling for better text color detection
 * 
 * The issue: Holiday images often have dark edges (borders, frames) but light centers
 * or vice versa. Since text appears in the center of calendar cards, we should only
 * sample the center 50-60% of the image for color analysis.
 */

export const CENTER_SAMPLING_CONFIG = {
  // Remove 20% from each edge, sample center 60%
  edgeMarginPercent: 0.2,
  centerSamplePercent: 0.6,
  
  // Calculate margins and sample dimensions
  getSampleDimensions: (canvasWidth: number, canvasHeight: number) => {
    const edgeMargin = Math.floor(canvasWidth * 0.2);
    const sampleWidth = canvasWidth - (edgeMargin * 2);
    const sampleHeight = canvasHeight - (edgeMargin * 2);
    
    return {
      x: edgeMargin,
      y: edgeMargin,
      width: sampleWidth,
      height: sampleHeight
    };
  }
};

export const VISUAL_EXAMPLES = {
  // Example 1: Dark frame with light center (common in holiday cards)
  darkFrameLightCenter: {
    description: "Holiday card with dark decorative border but light center where text appears",
    oldBehavior: "Would detect dark frame, use white text (unreadable on light center)",
    newBehavior: "Only samples center, detects light area, uses black text (perfect readability)",
    visual: "Frame: #2c3e50, Center: #f8f9fa"
  },
  
  // Example 2: Light frame with dark center  
  lightFrameDarkCenter: {
    description: "Image with bright border but dark central illustration",
    oldBehavior: "Would detect light frame, use black text (unreadable on dark center)", 
    newBehavior: "Only samples center, detects dark area, uses white text (perfect readability)",
    visual: "Frame: #ecf0f1, Center: #34495e"
  },
  
  // Example 3: Gradient images
  gradientImages: {
    description: "Images with light-to-dark gradients",
    oldBehavior: "Would average entire gradient, potentially poor contrast",
    newBehavior: "Samples center area, gets accurate middle-tone color",
    visual: "Gradient: #ffffff -> #000000, Center sample: #808080"
  }
};

/**
 * Before vs After comparison
 */
export const SAMPLING_COMPARISON = {
  before: {
    method: "Full image sampling",
    area: "100% of image pixels",
    problem: "Edge colors dominate, text area ignored",
    accuracy: "Poor for cards with borders/frames"
  },
  
  after: {
    method: "Center-only sampling", 
    area: "Center 60% of image pixels",
    advantage: "Only samples where text actually appears",
    accuracy: "Excellent for holiday cards and framed images"
  }
};

/**
 * Why 20% margins work well:
 * - Calendar cards have text in the very center
 * - Holiday images often have decorative borders (10-15%)
 * - Some images have vignetting or edge effects (5-10%)
 * - 20% provides safe margin for all these cases
 * - Still leaves 60% center area for accurate sampling
 */
export const MARGIN_RATIONALE = {
  calendarTextPosition: "Text appears in center 50% of card area",
  holidayImageBorders: "Many holiday cards have 10-15% decorative borders", 
  vignettingEffects: "Some images have edge darkening (5-10%)",
  safetyMargin: "20% covers all edge effects while preserving center",
  result: "60% center sampling provides optimal color detection"
};
