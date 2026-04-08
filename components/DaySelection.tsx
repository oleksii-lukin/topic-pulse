"use client";

import { useMemo, useRef, useEffect } from "react";

interface Holiday {
  color?: string;
  backgroundColor?: string;
  backgroundImage?: string;
  icon?: React.ReactNode;
  name?: string;
}

interface Day {
  id: string;
  dayName: string;
  label: string;
  date: string;
  timestamp: number;
  holiday?: Holiday;
}

interface DaySelectionProps {
  days: Day[];
  activeDay: string;
  onDaySelect: (dayId: string) => void;
  weekendHighlightColor?: string;
}

export function DaySelection({ 
  days, 
  activeDay, 
  onDaySelect, 
  weekendHighlightColor = "bg-blue-600/30 border-blue-200" 
}: DaySelectionProps) {
  const selectedWeekRef = useRef<HTMLDivElement>(null);

  // Scroll selected week into view when active day changes
  useEffect(() => {
    if (selectedWeekRef.current) {
      // Account for header height (approximately 80px based on navbar py-5)
      // Plus border width (2px) and small spacing for better visual positioning
      const headerHeight = 80;
      const borderWidth = 2; // border-2 = 2px
      const additionalSpacing = 8; // Small padding for visual comfort
      const totalOffset = headerHeight + borderWidth + additionalSpacing;
      
      const elementPosition = selectedWeekRef.current.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - totalOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  }, [activeDay]);
  // Helper function to check if a day is Monday (dayIndex = 1)
  const isMonday = (dayName: string) => dayName === "MON";
  
  // Helper function to check if a day is Sunday (dayIndex = 0)
  const isSunday = (dayName: string) => dayName === "SUN";
  
  // Helper function to check if a day is Saturday (dayIndex = 6)
  const isSaturday = (dayName: string) => dayName === "SAT";
  
  // Helper function to check if a day is a weekend day
  const isWeekend = (dayName: string) => isSaturday(dayName) || isSunday(dayName);

  // Group days into proper Monday-Sunday weeks
  const weeks = useMemo(() => {
    if (days.length === 0) return [];
    
    const weeksList: Day[][] = [];
    let currentWeek: Day[] = [];
    
    // Process all days in order, grouping by Monday-Sunday boundaries
    for (let i = 0; i < days.length; i++) {
      currentWeek.push(days[i]);
      
      // If we have a Sunday and it's the end of a week, or we have 7 days, start a new week
      if (isSunday(days[i].dayName) || currentWeek.length === 7) {
        weeksList.push([...currentWeek]);
        currentWeek = [];
      }
    }
    
    // Add any remaining days as the last (potentially incomplete) week
    if (currentWeek.length > 0) {
      weeksList.push(currentWeek);
    }
    
    return weeksList;
  }, [days]);

  return (
    <div className="flex gap-6 overflow-x-auto pb-4 custom-scrollbar no-scrollbar">
      {weeks.map((weekDays: Day[], weekIndex: number) => {
        const isFirstWeek = weekIndex === 0;
        const isLastWeek = weekIndex === weeks.length - 1;
        const isCurrentWeek = weekDays.some((day: Day) => day.id === activeDay);
        
        // Check if this week starts with Monday and ends with Sunday
        const weekStartsWithMonday = weekDays.length > 0 && isMonday(weekDays[0].dayName);
        const weekEndsWithSunday = weekDays.length > 0 && isSunday(weekDays[weekDays.length - 1].dayName);
        
        // Determine if we should trim borders according to spec:
        // - If week doesn't start with Monday -> no left border at all
        // - If Sunday is not being rendered -> no right border
        const shouldTrimLeft = !weekStartsWithMonday;
        const shouldTrimRight = !weekEndsWithSunday;
        
        // Determine border classes
        let borderClasses = "border-2"; // Default full border
        if (shouldTrimLeft && shouldTrimRight) {
          borderClasses = "border-t-2 border-b-2"; // No left or right border
        } else if (shouldTrimLeft) {
          borderClasses = "border-t-2 border-b-2 border-r-2"; // No left border
        } else if (shouldTrimRight) {
          borderClasses = "border-t-2 border-b-2 border-l-2"; // No right border
        }
        
        return (
          <div 
            key={`week-${weekIndex}`}
            ref={isCurrentWeek ? selectedWeekRef : undefined}
            className={`flex gap-4 p-4 ${borderClasses} transition-all ${
              isCurrentWeek 
                ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" 
                : "border-border bg-card"
            } ${
              isFirstWeek ? "rounded-r-lg" : isLastWeek ? "rounded-l-lg" : "rounded-lg"
            }`}
          >
            {weekDays.map((day: Day) => {
              const isWeekendDay = isWeekend(day.dayName);
              const isHoliday = !!day.holiday;
              
              // Determine styling based on state
              let buttonClasses = "flex flex-col items-center min-w-[120px] p-5 border-2 transition-all group relative overflow-hidden";
              
              if (activeDay === day.id) {
                if (isHoliday && day.holiday?.backgroundColor) {
                  // Use holiday colors for selected holiday
                  buttonClasses += ` ${day.holiday.backgroundColor} border-2 shadow-2xl`;
                  // Remove opacity from holiday background color for full color
                  const fullColorBg = day.holiday.backgroundColor.replace(/\/\d+/, '');
                  buttonClasses = buttonClasses.replace(day.holiday.backgroundColor, fullColorBg);
                } else if (isWeekendDay) {
                  // Use weekend colors for selected weekend day
                  buttonClasses += ` ${weekendHighlightColor} border-2 shadow-2xl`;
                  // Remove opacity from weekend highlight color for full color
                  const fullColorWeekend = weekendHighlightColor.replace(/\/\d+/, '');
                  buttonClasses = buttonClasses.replace(weekendHighlightColor, fullColorWeekend);
                } else {
                  buttonClasses += " bg-primary border-primary text-primary-foreground shadow-2xl shadow-primary/20";
                }
              } else if (isHoliday && day.holiday?.backgroundColor) {
                buttonClasses += ` ${day.holiday.backgroundColor} border-border text-foreground hover:opacity-80`;
              } else if (isWeekendDay) {
                // Use weekend highlight color for hover effects with slightly darker border
                buttonClasses += ` ${weekendHighlightColor} border-border text-muted-foreground hover:border-blue-400 hover:bg-blue-500/10 hover:text-foreground`;
              } else {
                buttonClasses += " bg-background border-border text-muted-foreground hover:border-gray-400 hover:bg-gray-500/10 hover:text-foreground";
              }
              
              return (
                <button
                  key={day.id}
                  onClick={() => onDaySelect(day.id)}
                  className={buttonClasses}
                  style={{
                    backgroundImage: day.holiday?.backgroundImage ? `url(${day.holiday.backgroundImage})` : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  {/* Holiday icon overlay */}
                  {isHoliday && day.holiday?.icon && (
                    <div className="absolute top-1 right-1">
                      <div className="w-5 h-5 bg-white/80 rounded-full flex items-center justify-center shadow-sm">
                        <span className="text-xs leading-none">
                          {day.holiday.icon}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  <span className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                    activeDay === day.id 
                      ? isHoliday && day.holiday?.color
                        ? day.holiday.color
                        : isWeekendDay
                        ? "text-foreground"
                        : "text-primary-foreground/70"
                      : isHoliday && day.holiday?.color
                      ? day.holiday.color
                      : "text-muted-foreground group-hover:text-primary"
                  }`}>
                    {day.dayName}
                  </span>
                  <span className={`text-xl font-black ${
                    activeDay === day.id && isHoliday && day.holiday?.color
                      ? day.holiday.color
                      : activeDay === day.id && isWeekendDay
                      ? "text-foreground font-bold"
                      : isHoliday && day.holiday?.color
                      ? day.holiday.color
                      : ''
                  }`}>{day.date}</span>
                  
                  {/* Holiday name */}
                  {isHoliday && day.holiday?.name && (
                    <span className="text-xs mt-1 opacity-70 truncate max-w-full">
                      {day.holiday.name}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
