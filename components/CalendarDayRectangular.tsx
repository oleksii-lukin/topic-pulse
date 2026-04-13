"use client";

import { useImageColor } from "@/hooks/use-image-color";
import { getOppositeColor, resolveTailwindToHex, getComplementaryColor } from "@/lib/image-color-utils";
import { Doc } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface CalendarDayRectangularProps {
  date: string;
  holidays: Doc<"holidays">[];
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
}

export function CalendarDayRectangular({
  date,
  holidays: dayHolidays,
  isSelected,
  onClick,
  className
}: CalendarDayRectangularProps) {
  const primaryHoliday = dayHolidays[0];
  const imageUrl = primaryHoliday?.image || primaryHoliday?.backgroundImage;
  const { textColor: imageContrastColor, dominantColor } = useImageColor(imageUrl);

  // Use same contrast logic as CalendarDay
  const effectiveContrastColor = imageUrl
    ? getComplementaryColor(dominantColor)
    : primaryHoliday?.color
      ? (primaryHoliday.color.startsWith('#') ? primaryHoliday.color : resolveTailwindToHex(primaryHoliday.color))
      : primaryHoliday?.backgroundColor
        ? getOppositeColor(primaryHoliday.backgroundColor)
        : '#ffffff';

  const showMask = dayHolidays.some(h => h.type === 'holiday' || h.image || h.backgroundImage);
  const hasImageBackground = !!imageUrl;

  // Use simple text contrast if no mask, or enhanced if showMask
  const textStyle = hasImageBackground
    ? { color: imageContrastColor }
    : { color: getOppositeColor(primaryHoliday?.backgroundColor || '#ffffff') };

  const finalStyle = {
    backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundColor: !imageUrl && primaryHoliday?.backgroundColor?.startsWith('bg-')
      ? resolveTailwindToHex(primaryHoliday.backgroundColor)
      : undefined,
    ...textStyle
  } as React.CSSProperties;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${dayNames[d.getDay()]}, ${monthNames[d.getMonth()]} ${d.getDate()}`;
  };

  return (
    <div
      className={cn(
        "p-4 border rounded-xl cursor-pointer transition-all hover:shadow-xl group overflow-hidden relative",
        isSelected
          ? "ring-2 ring-primary shadow-lg scale-[1.02]"
          : "border-border bg-card hover:border-primary/50",
        className
      )}
      style={finalStyle}
      onClick={onClick}
    >
      {/* Overlay to ensure readability if needed */}
      {hasImageBackground && <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />}

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex gap-1">
                {dayHolidays.slice(0, 3).map((holiday) => (
                  holiday.icon && (
                    <span
                      key={holiday._id}
                      className="text-xl px-1 rounded"
                      style={showMask ? { backgroundColor: effectiveContrastColor, color: getOppositeColor(effectiveContrastColor) } : {}}
                    >
                      {holiday.icon}
                    </span>
                  )
                ))}
              </div>
              <div className="flex-1">
                <h4
                  className="font-black uppercase tracking-tight text-sm inline-block px-2 py-0.5 rounded"
                  style={showMask ? { backgroundColor: effectiveContrastColor, color: getOppositeColor(effectiveContrastColor) } : {}}
                >
                  {dayHolidays.length === 0 ? "No Events" : (dayHolidays.length === 1 ? primaryHoliday.name : `${dayHolidays.length} Events`)}
                </h4>
              </div>
            </div>

            <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-2">
              {formatDate(date)}
            </p>

            {dayHolidays.length > 1 && (
              <div className="space-y-1 mb-2">
                {dayHolidays.slice(0, 2).map((holiday) => (
                  <div key={holiday._id} className="text-xs font-bold flex items-center gap-1">
                    {holiday.icon && <span>{holiday.icon}</span>}
                    <span className="truncate">{holiday.name}</span>
                  </div>
                ))}
              </div>
            )}

            {dayHolidays.length === 1 && primaryHoliday.description && (
              <p className="text-xs font-medium opacity-90 line-clamp-2 mb-2">
                {primaryHoliday.description}
              </p>
            )}

            <div className="flex items-center gap-2 mt-3">
              <div className="flex gap-1">
                {Array.from(new Set(dayHolidays.map(h => h.type))).map((type) => (
                  <Badge
                    key={type}
                    variant={type === "holiday" ? "default" : "secondary"}
                    className="text-[9px] font-black uppercase px-2 py-0 h-4 border-none shadow-sm"
                  >
                    {type}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
