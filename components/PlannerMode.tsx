"use client";

import { DaySelection } from "@/components/DaySelection";
import { SessionCard, SessionCardProps } from "@/components/SessionCard";
import { Doc } from "@/convex/_generated/dataModel";

interface PlannerModeProps {
  days: Array<{
    id: string;
    dayName: string;
    label: string;
    date: string;
    timestamp: number;
  }>;
  activeDay: string;
  onDaySelect: (dayId: string) => void;
  isDataLoaded: boolean;
  sessions: SessionCardProps[];
  holidays: Doc<"holidays">[];
}

export function PlannerMode({
  days,
  activeDay,
  onDaySelect,
  isDataLoaded,
  sessions,
  holidays
}: PlannerModeProps) {
  return (
    <div className="space-y-8">
      {/* Horizontal Date Tabs - Grouped by Weeks */}
      <DaySelection
        days={days}
        activeDay={activeDay}
        onDaySelect={onDaySelect}
        isDataLoaded={isDataLoaded}
        holidays={holidays}
      />

      {/* Session Cards */}
      <div className="grid grid-cols-1 gap-8">
        {sessions.map((session) => (
          <div key={session.eventId} className="h-full">
            <SessionCard {...session} />
          </div>
        ))}
      </div>
    </div>
  );
}
