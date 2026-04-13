/**
 * Demo utility to show text shadow effects for better readability
 */

export const getTextShadowStyles = (shadowColor: string) => ({
  textShadow: `
    0 1px 2px ${shadowColor}, 
    0 2px 4px ${shadowColor}, 
    0 4px 8px ${shadowColor},
    0 8px 16px ${shadowColor}
  `,
  WebkitTextStroke: '0.5px transparent',
  textRendering: 'optimizeLegibility'
});

export const DEMO_COLORS = {
  // Dark backgrounds need light text
  darkBackground: {
    textColor: '#ffffff',
    shadowColor: 'rgba(0, 0, 0, 0.8)',
    description: 'Dark image background with white text and black shadows'
  },
  
  // Light backgrounds need dark text  
  lightBackground: {
    textColor: '#000000',
    shadowColor: 'rgba(255, 255, 255, 0.8)',
    description: 'Light image background with black text and white shadows'
  },
  
  // Medium backgrounds can use either
  mediumBackground: {
    textColor: '#ffffff',
    shadowColor: 'rgba(0, 0, 0, 0.9)',
    description: 'Medium-toned background with high contrast shadows'
  }
};

/**
 * CSS class generator for dynamic text styling
 */
export const generateTextClass = (textColor: string, shadowColor: string) => {
  return `
    color: ${textColor};
    text-shadow: 
      0 1px 2px ${shadowColor}, 
      0 2px 4px ${shadowColor}, 
      0 4px 8px ${shadowColor};
    font-weight: 600;
    text-rendering: optimizeLegibility;
  `;
};
