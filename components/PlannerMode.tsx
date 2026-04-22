"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DaySelection } from "@/components/DaySelection";
import { SessionCard } from "@/components/SessionCard";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { FunctionReturnType } from "convex/server";

interface PlannerModeProps {
  isDataLoaded: boolean;
  events: FunctionReturnType<typeof api.events.listUpcoming>;
  currentUser: Doc<"users"> | undefined;
}

export function PlannerMode({
  isDataLoaded,
  events,
  currentUser
}: PlannerModeProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const updateTemporaryInterest = useMutation(api.users.updateTemporaryInterest);

  const todayStr = useMemo(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  }, []);

  const endRangeStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  }, []);

  const holidays = useQuery(api.holidays.list, {
    from: todayStr,
    to: endRangeStr
  }) || [];

  // Generate days for the current 2-week period starting from today
  const days = useMemo(() => {
    const today = new Date();
    const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const weekDays = [];

    // Generate 14 days starting from today
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayIndex = date.getDay();
      const dateStr = date.toISOString().split('T')[0];

      weekDays.push({
        id: dateStr, // Use YYYY-MM-DD format as ID
        dayName: dayNames[dayIndex], // Store day name separately for display
        label: date.toLocaleDateString('en-US', { weekday: 'long' }),
        date: `${monthNames[date.getMonth()]} ${date.getDate()}`,
        timestamp: date.getTime(),
        dateStr: dateStr
      });
    }
    return weekDays;
  }, []);

  const [activeDay, setActiveDay] = useState(() => {
    const dateParam = searchParams.get('date');
    if (dateParam) {
      const parsedDate = new Date(dateParam + 'T00:00:00'); // Parse as local midnight
      if (!isNaN(parsedDate.getTime())) {
        // Check if the date is within our 14-day range
        const today = new Date();
        const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const dayDiff = Math.floor((parsedDate.getTime() - todayMidnight.getTime()) / (24 * 60 * 60 * 1000));
        if (dayDiff >= 0 && dayDiff < 14) {
          return dateParam; // Use YYYY-MM-DD format directly
        }
      }
    }
    return todayStr; // Start with today in YYYY-MM-DD format
  });

  // Sync activeDay to URL
  useEffect(() => {
    if (searchParams.get('date') !== activeDay) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('date', activeDay);
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [activeDay, router, searchParams]);

  // Get events for the selected day
  const dayEvents = useMemo(() => {
    const activeDayData = days.find(d => d.id === activeDay);
    if (!activeDayData) return [];

    const startOfDay = new Date(activeDayData.timestamp);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(activeDayData.timestamp);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const filteredEvents = events.filter(event =>
      event.start >= startOfDay.getTime() && event.start <= endOfDay.getTime()
    );

    console.log(`Events for ${activeDayData.label} (${activeDayData.date}):`, {
      totalEvents: events.length,
      dayEvents: filteredEvents.length,
      startOfDay: startOfDay.toISOString(),
      endOfDay: endOfDay.toISOString(),
      events: filteredEvents
    });

    return filteredEvents;
  }, [activeDay, days, events]);

  // Separate main and modifier events for the selected day
  const mainEvents = useMemo(() => dayEvents.filter(e => e.role === 'main'), [dayEvents]);
  const modifierEvents = useMemo(() => dayEvents.filter(e => e.role === 'modifier'), [dayEvents]);

  // Convert main events to session cards
  const sessions = useMemo(() => {
    return mainEvents.map(event => {
      const interest = event.resolvedInterest;

      // Format time
      const eventTime = new Date(event.start).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });

      // Mock host
      const host = {
        name: 'Sarah Chen',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
        isModerator: true,
        location: 'San Francisco, CA'
      };

      // Get active modifiers for this event (max 3)
      const activeModifiers = modifierEvents
        .filter(modEvent => modEvent.start >= event.start && modEvent.start < event.end)
        .slice(0, 3)
        .map((modEvent, index) => {
          const modInterest = modEvent.resolvedInterest;
          return {
            id: modEvent._id,
            label: modInterest?.name || 'Modifier',
            icon: modInterest?.icon || '',
            color: "text-primary",
            description: `${modInterest?.name || 'Modifier'} discussion for enhanced learning experience.`,
            isActive: index % 2 === 0 // Alternate active/inactive for demo
          };
        });

      // Get all other modifiers for the day (excluding those in active)
      const activeModifierIds = new Set(activeModifiers.map(m => m.id));
      const historicalModifiers = modifierEvents
        .filter(modEvent => !activeModifierIds.has(modEvent._id)) // Exclude active modifiers
        .map((modEvent, index) => {
          const modInterest = modEvent.resolvedInterest;
          return {
            _id: modEvent._id,
            name: modInterest?.name || 'Modifier',
            description: `${modInterest?.name || 'Modifier'} discussion from earlier today.`,
            icon: modInterest?.icon || '',
            isActive: index % 3 !== 2 // Make every third one inactive for demo
          };
        });

      // Mock participants
      const participants = {
        avatars: ['https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face', 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face', 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'],
        currentCount: 23,
        maxCount: 50
      };

      return {
        topic: interest?.name || 'Session',
        description: interest?.description || `Discussion about ${interest?.name}`,
        host,
        level: 'B2-C1', // Main events don't have difficulty, use default
        duration: `${Math.round((event.end - event.start) / (1000 * 60))} MINS`,
        time: eventTime,
        interests: activeModifiers.map(mod => {
          const modEvent = modifierEvents.find(m => m._id === mod.id);
          return {
            _id: modEvent?.interestId || event.interestId,
            name: mod.label,
            description: mod.description,
            icon: mod.icon,
          };
        }),
        userTemporaryInterests: currentUser?.temporaryInterests || [],
        userPermanentInterests: currentUser?.interests || [],
        onToggleInterest: (interestId: Id<"interests">, enabled: boolean) => {
          updateTemporaryInterest({ interestId, enabled });
        },
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop',
        eventId: event._id,
        participants,
        isLive: (event._id.charCodeAt(0) % 10) > 7, // Deterministic live status for demo
        provider: 'Zoom',
        historicalModifiers
      };
    });
  }, [mainEvents, modifierEvents, currentUser, updateTemporaryInterest]);
  
  return (
    <div className="space-y-8">
      {/* Horizontal Date Tabs - Grouped by Weeks */}
      <DaySelection
        days={days}
        activeDay={activeDay}
        onDaySelect={setActiveDay}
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
