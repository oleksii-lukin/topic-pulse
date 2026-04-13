"use client";

import { useImageColor } from "@/hooks/use-image-color";
import { getTextStyles, getOppositeColor, resolveTailwindToHex, getComplementaryColor } from "@/lib/image-color-utils";
import { getEnhancedTextStyles } from "@/lib/text-mask-utils";
import { Doc } from "@/convex/_generated/dataModel";

interface CalendarDayProps {
  date: string;
  day: number;
  dayName: string;
  isCurrentMonth: boolean;
  holidays: Doc<"holidays">[];
  isWeekend: boolean;
  isSelected: boolean;
  weekendHighlightColor: string;
  onClick: () => void;
}

export function CalendarDay({
  date,
  day,
  dayName,
  isCurrentMonth,
  holidays,
  isWeekend,
  isSelected,
  weekendHighlightColor,
  onClick
}: CalendarDayProps) {
  const hasHolidays = holidays.length > 0;
  const primaryHoliday = holidays[0];

  // Analyze image color for text styling
  const imageUrl = primaryHoliday?.image || primaryHoliday?.backgroundImage;
  const { textColor: imageContrastColor, shadowColor, dominantColor } = useImageColor(imageUrl);

  // Determine the effective contrast color to use for masks
  const effectiveContrastColor = imageUrl
    ? getComplementaryColor(dominantColor)
    : primaryHoliday?.color
      ? (primaryHoliday.color.startsWith('#') ? primaryHoliday.color : resolveTailwindToHex(primaryHoliday.color))
      : primaryHoliday?.backgroundColor
        ? getOppositeColor(primaryHoliday.backgroundColor)
        : '#ffffff';

  // Necessary debug logging for holiday styling
  if (hasHolidays) {
    console.groupCollapsed(`📅 Day ${day} Styling: ${primaryHoliday?.name}`);
    console.log(`- Background: ${imageUrl ? 'Image' : 'Color'}`);
    console.log(`- Mask Color: ${effectiveContrastColor}`);
    console.log(`- Image Contrast: ${imageContrastColor}`);
    console.groupEnd();
  }

  // Determine if we should show the enhanced mask
  const showMask = holidays.some(h => h.type === 'holiday' || h.image || h.backgroundImage);

  // Determine button styling
  let buttonClasses = "relative flex flex-col items-center justify-center min-h-[80px] p-3 border-2 transition-all group overflow-hidden rounded-lg";

  if (isSelected) {
    if (hasHolidays && primaryHoliday?.backgroundColor) {
      // Use primary holiday colors for selected day
      const fullColorBg = primaryHoliday.backgroundColor.replace(/\/\d+/, '');
      buttonClasses += ` ${fullColorBg} border-2 shadow-2xl`;
    } else if (isWeekend) {
      // Use weekend colors for selected weekend day
      const fullColorWeekend = weekendHighlightColor.replace(/\/\d+/, '');
      buttonClasses += ` ${fullColorWeekend} border-2 shadow-2xl`;
    } else {
      buttonClasses += " bg-primary border-primary text-primary-foreground shadow-2xl shadow-primary/20";
    }
  } else if (hasHolidays && primaryHoliday?.backgroundColor) {
    if (isCurrentMonth) {
      buttonClasses += ` ${primaryHoliday.backgroundColor} border-border text-foreground hover:opacity-80`;
    } else {
      // Muted version of holiday color for disabled days
      const mutedHolidayColor = primaryHoliday.backgroundColor.replace(/\/\d+/, '/10');
      buttonClasses += ` ${mutedHolidayColor} border-border text-muted-foreground/50`;
    }
  } else if (isWeekend) {
    if (isCurrentMonth) {
      buttonClasses += ` ${weekendHighlightColor} border-border text-muted-foreground hover:border-blue-400 hover:bg-blue-500/10 hover:text-foreground`;
    } else {
      // Muted version of weekend color for disabled days - completely override
      buttonClasses += " bg-blue-600/10 border-blue-200/50 text-muted-foreground/50";
    }
  } else if (!isCurrentMonth) {
    buttonClasses += " bg-muted/30 border-border text-muted-foreground/50";
  } else {
    buttonClasses += " bg-background border-border text-muted-foreground hover:border-gray-400 hover:bg-gray-500/10 hover:text-foreground";
  }

  // Determine text styling based on whether we have an image background
  const hasImageBackground = !!(primaryHoliday?.image || primaryHoliday?.backgroundImage);
  const textStyle = hasImageBackground ? getTextStyles(imageContrastColor, shadowColor) : {};

  return (
    <button
      key={date}
      onClick={onClick}
      className={buttonClasses}
      style={{
        backgroundImage: (primaryHoliday?.image || primaryHoliday?.backgroundImage)
          ? `url(${primaryHoliday.image || primaryHoliday.backgroundImage})`
          : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        ...textStyle
      }}
      disabled={!isCurrentMonth}
    >
      {/* Holiday icons overlay */}
      {hasHolidays && (
        <div className="absolute top-1 right-1 flex gap-1">
          {holidays.slice(0, 3).map((holiday, index) => (
            <div
              key={holiday._id}
              className="w-5 h-5 bg-white/80 rounded-full flex items-center justify-center shadow-sm"
              style={{ zIndex: 3 - index }}
            >
              <span className="text-xs leading-none">
                {holiday.icon}
              </span>
            </div>
          ))}
          {holidays.length > 3 && (
            <div className="w-5 h-5 bg-white/80 rounded-full flex items-center justify-center shadow-sm text-xs font-bold">
              +{holidays.length - 3}
            </div>
          )}
        </div>
      )}

      <span
        className={`text-[10px] font-black uppercase tracking-widest mb-1 ${!showMask && isSelected
          ? isWeekend ? "text-foreground" : "text-primary-foreground/70"
          : !showMask && isCurrentMonth ? "text-muted-foreground group-hover:text-primary"
            : !showMask ? "text-muted-foreground/50"
              : ""
          }`}
        style={showMask ? getEnhancedTextStyles('day', effectiveContrastColor, shadowColor, primaryHoliday?.backgroundColor) : {}}
      >
        {dayName}
      </span>

      <span
        className={`text-lg font-black ${!showMask && isSelected && isWeekend ? "text-foreground font-bold" : ""
          }`}
        style={showMask ? getEnhancedTextStyles('date', effectiveContrastColor, shadowColor, primaryHoliday?.backgroundColor) : {}}
      >
        {day}
      </span>

      {/* Holiday names */}
      {
        hasHolidays && (
          <div className="text-xs mt-1 opacity-70 truncate max-w-full text-center" style={hasImageBackground ? textStyle : {}}>
            {holidays.length === 1 ? (
              <span style={hasImageBackground ? textStyle : {}}>{primaryHoliday.name}</span>
            ) : (
              <div className="flex flex-col gap-0.5">
                {holidays.slice(0, 2).map((holiday) => (
                  <span key={holiday._id} className="truncate" style={hasImageBackground ? textStyle : {}}>
                    {holiday.name}
                  </span>
                ))}
                {holidays.length > 2 && (
                  <span className="text-xs opacity-50" style={hasImageBackground ? textStyle : {}}>
                    +{holidays.length - 2} more
                  </span>
                )}
              </div>
            )}
          </div>
        )
      }

      {/* Weekend indicator */}
      {isWeekend && !hasHolidays && (
        <span className="text-xs mt-1 opacity-50">
          Weekend
        </span>
      )}
    </button>
  );
}
