"use client";

import { useMemo, useRef, useEffect } from "react";
import { Doc } from "@/convex/_generated/dataModel";
import { CalendarDay } from "@/components/CalendarDay";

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
  dateStr: string;
}

interface DaySelectionProps {
  days: Day[];
  activeDay: string;
  onDaySelect: (dayId: string) => void;
  weekendHighlightColor?: string;
  isDataLoaded?: boolean;
  holidays: Doc<"holidays">[];
}

export function DaySelection({
  days,
  activeDay,
  onDaySelect,
  weekendHighlightColor = "bg-blue-600/30 border-blue-200",
  isDataLoaded = false,
  holidays
}: DaySelectionProps) {
  const selectedWeekRef = useRef<HTMLDivElement>(null);

  // Scroll selected week into view when active day changes or on mount
  useEffect(() => {
    // Only scroll if data is loaded to avoid timing issues
    if (!selectedWeekRef.current || !isDataLoaded) {
      return;
    }

    // Use requestAnimationFrame to ensure DOM is fully rendered
    const scrollWithRAF = () => {
      requestAnimationFrame(() => {
        if (!selectedWeekRef.current) return;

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
      });
    };

    // Add small delay to ensure content is rendered
    const timeoutId = setTimeout(scrollWithRAF, 50);
    return () => clearTimeout(timeoutId);
  }, [activeDay, isDataLoaded]);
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
            className={`flex gap-4 p-4 ${borderClasses} transition-all ${isCurrentWeek
              ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
              : "border-border bg-card"
              } ${isFirstWeek ? "rounded-r-lg" : isLastWeek ? "rounded-l-lg" : "rounded-lg"
              }`}
          >
            {weekDays.map((day: Day) => {
              const isWeekendDay = isWeekend(day.dayName);
              const dayHolidays = holidays.filter(h => h.date === day.dateStr);

              return (
                <CalendarDay
                  key={day.id}
                  date={day.dateStr}
                  day={Number(day.date.split(' ')[1])}
                  dayName={day.dayName}
                  isCurrentMonth={true} // In this view, they are all essentially current/clickable
                  holidays={dayHolidays}
                  isWeekend={isWeekendDay}
                  isSelected={activeDay === day.id}
                  weekendHighlightColor={weekendHighlightColor}
                  onClick={() => onDaySelect(day.id)}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
