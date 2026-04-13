"use client";

import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";
import { CalendarDay } from "@/components/CalendarDay";

import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon } from "@hugeicons/core-free-icons";

interface HolidayCalendarProps {
  selectedDate: string;
  onDateSelect: (date: string, holidays?: Doc<"holidays">[]) => void;
  year: number;
  month: number;
  weekendHighlightColor?: string;
}

interface CalendarDay {
  date: string;
  day: number;
  dayName: string;
  isCurrentMonth: boolean;
  holidays: Doc<"holidays">[];
  isWeekend: boolean;
}

export function HolidayCalendar({
  selectedDate,
  onDateSelect,
  year,
  month,
  weekendHighlightColor = "bg-blue-600/30 border-blue-200"
}: HolidayCalendarProps) {
  const holidays = useQuery(api.holidays.list, {
    from: `${year}-${month.toString().padStart(2, '0')}-01`,
    to: `${year}-${month.toString().padStart(2, '0')}-31`
  });

  // Helper function to get day name abbreviation
  const getDayName = (date: Date) => {
    const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    // Adjust for Monday-first week: Sunday (0) should be last, Monday (1) should be first
    const dayIndex = date.getDay() === 0 ? 6 : date.getDay() - 1;
    return days[dayIndex];
  };

  // Helper function to check if a day is weekend
  const isWeekend = (date: Date) => {
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
  };

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const daysInMonth = lastDay.getDate();

    // Get the day of the week for the first day (0 = Sunday, 1 = Monday, etc.)
    // Convert to Monday-first: Monday=0, Tuesday=1, ..., Sunday=6
    const firstDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;

    const days: CalendarDay[] = [];

    // Add previous month's trailing days
    if (firstDayOfWeek > 0) {
      const prevMonth = new Date(year, month - 1, 0); // Last day of previous month
      const prevMonthDaysInMonth = prevMonth.getDate();
      for (let i = firstDayOfWeek - 1; i >= 0; i--) {
        const date = new Date(year, month - 2, prevMonthDaysInMonth - i);
        const dateStr = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;

        days.push({
          date: dateStr,
          day: date.getDate(),
          dayName: getDayName(date),
          isCurrentMonth: false,
          isWeekend: isWeekend(date),
          holidays: holidays?.filter(h => h.date === dateStr) || []
        });
      }
    }

    // Add current month's days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month - 1, day);
      const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;

      days.push({
        date: dateStr,
        day: day,
        dayName: getDayName(date),
        isCurrentMonth: true,
        isWeekend: isWeekend(date),
        holidays: holidays?.filter(h => h.date === dateStr) || []
      });
    }

    // Add next month's leading days to complete the LAST row only
    const daysInLastRow = days.length % 7;
    const remainingDays = daysInLastRow === 0 ? 0 : 7 - daysInLastRow;

    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month, day);
      const dateStr = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;

      days.push({
        date: dateStr,
        day: date.getDate(),
        dayName: getDayName(date),
        isCurrentMonth: false,
        isWeekend: isWeekend(date),
        holidays: holidays?.filter(h => h.date === dateStr) || []
      });
    }

    return days;
  }, [year, month, holidays]);

  // Group days into weeks
  const weeks = useMemo(() => {
    const weeksList: CalendarDay[][] = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
      weeksList.push(calendarDays.slice(i, i + 7));
    }
    return weeksList;
  }, [calendarDays]);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  if (holidays === undefined) {
    return (
      <div className="bg-card border border-border rounded-lg p-6 flex flex-col items-center justify-center min-h-[400px] gap-4">
        <HugeiconsIcon icon={Loading03Icon} className="size-10 animate-spin text-primary/40" />
        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground animate-pulse">
          Loading Holiday Calendar...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-black uppercase tracking-tight">
          {monthNames[month - 1]} {year}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Click on any day to view or edit holiday information
        </p>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-2 mb-4">
        {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => (
          <div
            key={day}
            className="text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="space-y-2">
        {weeks.map((week, weekIndex) => (
          <div key={`week-${weekIndex}`} className="grid grid-cols-7 gap-2">
            {week.map((day) => (
              <CalendarDay
                key={day.date}
                date={day.date}
                day={day.day}
                dayName={day.dayName}
                isCurrentMonth={day.isCurrentMonth}
                holidays={day.holidays}
                isWeekend={day.isWeekend}
                isSelected={selectedDate === day.date}
                weekendHighlightColor={weekendHighlightColor}
                onClick={() => onDateSelect(day.date, day.holidays)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
