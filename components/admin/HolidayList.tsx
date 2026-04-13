"use client";

import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignCircleIcon } from "@hugeicons/core-free-icons";
import { CalendarDayRectangular } from "@/components/CalendarDayRectangular";

interface HolidayListProps {
  selectedDate: string;
  onHolidaySelect: (holiday: Doc<"holidays">) => void;
  year: number;
  month: number;
}

// Using CalendarDayRectangular instead of local DateGroup

export function HolidayList({
  selectedDate,
  onHolidaySelect,
  year,
  month
}: HolidayListProps) {
  const holidays = useQuery(api.holidays.list, {
    from: `${year}-${month.toString().padStart(2, '0')}-01`,
    to: `${year}-${month.toString().padStart(2, '0')}-31`
  });

  // Group holidays by date and type, sort by date
  const groupedHolidays = useMemo(() => {
    if (!holidays) return { byDate: {}, holidays: [], weekends: [] };

    const sorted = [...holidays].sort((a, b) => a.date.localeCompare(b.date));

    // Group by date
    const byDate: Record<string, Doc<"holidays">[]> = {};
    sorted.forEach(holiday => {
      if (!byDate[holiday.date]) {
        byDate[holiday.date] = [];
      }
      byDate[holiday.date].push(holiday);
    });

    return {
      byDate,
      holidays: sorted.filter(h => h.type === "holiday"),
      weekends: sorted.filter(h => h.type === "weekend")
    };
  }, [holidays]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    return `${dayNames[date.getDay()]}, ${monthNames[date.getMonth()]} ${date.getDate()}`;
  };


  return (
    <div className="space-y-6 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black uppercase tracking-tight">Events</h3>
          <p className="text-sm text-muted-foreground">
            All holidays and weekends for {year}-{month.toString().padStart(2, '0')}
          </p>
        </div>
      </div>

      {/* Events grouped by date */}
      {Object.keys(groupedHolidays.byDate).length > 0 && (
        <div className="space-y-3 flex-1 flex flex-col min-h-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-black uppercase text-primary">Events by Date</h4>
            <Badge variant="outline" className="text-xs">
              {Object.keys(groupedHolidays.byDate).length} dates
            </Badge>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[580px] border border-border rounded-lg bg-card p-3">
            {Object.entries(groupedHolidays.byDate)
              .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
              .map(([date, dayHolidays]) => (
                <CalendarDayRectangular
                  key={date}
                  date={date}
                  holidays={dayHolidays}
                  isSelected={selectedDate === date}
                  onClick={() => onHolidaySelect(dayHolidays[0])}
                />
              ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {holidays && holidays.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <HugeiconsIcon icon={PlusSignCircleIcon} className="size-6 text-muted-foreground" />
          </div>
          <h4 className="font-bold text-sm mb-2">No Events Yet</h4>
          <p className="text-xs text-muted-foreground mb-4">
            Click on any day in the calendar to add custom holidays
          </p>
        </div>
      )}

      {/* Loading State */}
      {holidays === undefined && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-black uppercase text-muted-foreground">Loading...</h4>
          </div>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 border border-border rounded-lg">
                <div className="animate-pulse space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
