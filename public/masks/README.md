# Text Mask Files for Holiday Calendar

This directory contains mask files used to create decorative backgrounds for date and day text in the holiday calendar.

## Files

- `date-mask.png` (100x50px) - Background mask for date numbers (e.g., "25", "12")
- `day-mask.png` (80x40px) - Background mask for day names (e.g., "MON", "TUE")

## Current Status

Both files are currently empty transparent PNG files. You should replace them with your own decorative mask designs.

## How to Replace

1. **Create new PNG files** with the exact same dimensions:
   - `date-mask.png`: 100x50 pixels
   - `day-mask.png`: 80x40 pixels

2. **Design guidelines**:
   - Use solid colors or gradients inside the mask shape
   - Keep areas outside the mask shape transparent
   - Ensure high contrast for text readability
   - Consider holiday themes for seasonal appeal

3. **Replace the files** in this directory
4. **The masks will be automatically applied** to the calendar text

## Design Suggestions

### Date Mask (100x50px)
- Rounded rectangles
- Circles or ovals
- Holiday-themed shapes (stars, hearts, etc.)
- Decorative badges

### Day Mask (80x40px)
- Small banners
- Flag shapes
- Day-specific icons
- Minimalist badges

## Technical Requirements

- **Format**: PNG with transparency
- **Color Mode**: RGB with alpha channel
- **Dimensions**: Must match exactly (100x50 for date, 80x40 for day)
- **File Size**: Keep small for performance
- **Transparency**: Required for areas outside the mask shape

## How It Works

The masks are applied using CSS mask properties:

```css
-webkit-mask-image: url('/masks/date-mask.png');
-webkit-mask-size: contain;
-webkit-mask-position: center;
-webkit-mask-repeat: no-repeat;
```

This creates a clipping effect where only the masked area shows the background color or pattern.

## Testing

After replacing the files:

1. Test with different holiday images
2. Verify text remains readable
3. Check both light and dark backgrounds
4. Ensure masks don't obscure text completely

## Examples

### Simple Date Mask
- White rounded rectangle with subtle gradient
- Works well on most backgrounds
- Professional appearance

### Themed Day Mask
- Small banner shape with holiday colors
- Changes per season (red/green for Christmas, pastels for Easter)
- Adds visual interest

## Troubleshooting

**Masks not showing?**
- Check file paths are correct
- Ensure files are valid PNGs with transparency
- Verify browser supports CSS mask properties

**Text not readable?**
- Increase contrast in mask design
- Test with different background colors
- Consider lighter/darker mask colors

**Performance issues?**
- Optimize PNG file size
- Reduce complexity of mask shapes
- Use simpler gradients

## Inspiration

Look at:
- Calendar apps for date styling ideas
- Holiday card designs for seasonal themes
- Badge designs for shape inspiration
- Icon libraries for simple shapes

Remember: The goal is to enhance readability while adding visual appeal to the holiday calendar!
