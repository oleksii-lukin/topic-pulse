"use client";

import { useMemo } from "react";

interface Day {
  id: string;
  dayName: string;
  label: string;
  date: string;
  timestamp: number;
}

interface DaySelectionProps {
  days: Day[];
  activeDay: string;
  onDaySelect: (dayId: string) => void;
}

export function DaySelection({ days, activeDay, onDaySelect }: DaySelectionProps) {
  // Helper function to check if a day is Monday (dayIndex = 1)
  const isMonday = (dayName: string) => dayName === "MON";
  
  // Helper function to check if a day is Sunday (dayIndex = 0)
  const isSunday = (dayName: string) => dayName === "SUN";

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
            className={`flex gap-4 p-4 ${borderClasses} transition-all ${
              isCurrentWeek 
                ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" 
                : "border-border bg-card"
            } ${
              isFirstWeek ? "rounded-r-lg" : isLastWeek ? "rounded-l-lg" : "rounded-lg"
            }`}
          >
            {weekDays.map((day: Day) => (
              <button
                key={day.id}
                onClick={() => onDaySelect(day.id)}
                className={`flex flex-col items-center min-w-[120px] p-5 border-2 transition-all group ${
                  activeDay === day.id
                    ? "bg-primary border-primary text-primary-foreground shadow-2xl shadow-primary/20"
                    : "bg-background border-border text-muted-foreground hover:border-primary hover:bg-primary/5 hover:text-foreground"
                }`}
              >
                <span className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                  activeDay === day.id 
                    ? "text-primary-foreground/70" 
                    : "text-muted-foreground group-hover:text-primary"
                }`}>
                  {day.dayName}
                </span>
                <span className="text-xl font-black">{day.date}</span>
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}
