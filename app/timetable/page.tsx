"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";
import { useRouter, useSearchParams } from "next/navigation";
import { MOCK_AVATAR_URL } from "@/lib/constants";
import { api } from "@/convex/_generated/api";
import { PlannerMode } from "@/components/PlannerMode";
import { AdventurerMode } from "@/components/AdventurerMode";
import {
  Calendar01Icon,
  Note01Icon,
  Compass01Icon
} from "@hugeicons/core-free-icons";


function TimetablePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeDay, setActiveDay] = useState(() => {
    const dateParam = searchParams.get('date');
    if (dateParam) {
      const parsedDate = new Date(dateParam + 'T00:00:00'); // Parse as local midnight
      if (!isNaN(parsedDate.getTime())) {
        // Get today's date at midnight for consistent comparison
        const today = new Date();
        const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());

        // Calculate day difference using local timezone
        const dayDiff = Math.floor((parsedDate.getTime() - todayMidnight.getTime()) / (24 * 60 * 60 * 1000));
        if (dayDiff >= 0 && dayDiff < 14) {
          return `day-${dayDiff}`;
        }
      }
    }
    return "day-0"; // Start with today (day-0)
  });
  const [mode, setMode] = useState<"planner" | "adventurer">("planner");

  // Fetch real data from Convex
  const interests = useQuery(api.interests.list);
  const topics = useQuery(api.topics.list, {});
  const events = useQuery(api.events.listUpcoming, { days: 14 });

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

  // Memoize data to prevent unnecessary re-renders
  const memoizedInterests = useMemo(() => interests || [], [interests]);
  const memoizedTopics = useMemo(() => topics || [], [topics]);
  const memoizedEvents = useMemo(() => events || [], [events]);

  // Get current time for status calculations
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  // Sync activeDay to URL
  useEffect(() => {
    // Convert day-n format back to actual date
    const dayIndex = parseInt(activeDay.replace('day-', ''), 10);
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + dayIndex);

    // Use local timezone formatting to avoid UTC conversion issues
    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;

    if (searchParams.get('date') !== dateString) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('date', dateString);
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [activeDay, router, searchParams]);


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

      weekDays.push({
        id: `day-${i}`, // Unique ID for each day
        dayName: dayNames[dayIndex], // Store day name separately for display
        label: date.toLocaleDateString('en-US', { weekday: 'long' }),
        date: `${monthNames[date.getMonth()]} ${date.getDate()}`,
        timestamp: date.getTime(),
        dateStr: date.toISOString().split('T')[0]
      });
    }
    return weekDays;
  }, []);

  // Get events for the selected day
  const dayEvents = useMemo(() => {
    const activeDayData = days.find(d => d.id === activeDay);
    if (!activeDayData) return [];

    const startOfDay = new Date(activeDayData.timestamp);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(activeDayData.timestamp);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const filteredEvents = memoizedEvents.filter(event =>
      event.start >= startOfDay.getTime() && event.start <= endOfDay.getTime()
    );

    // Resolve IDs to actual data for logging
    const resolvedEvents = filteredEvents.map(event => {
      const interest = memoizedInterests.find(i => i._id === event.interestId);
      const eventTopics = memoizedTopics.filter(t => event.topicIds.includes(t._id));

      return {
        ...event,
        resolvedInterest: interest,
        resolvedTopics: eventTopics
      };
    });

    console.log(`Resolved events for ${activeDayData.label} (${activeDayData.date}):`, resolvedEvents);

    return filteredEvents;
  }, [activeDay, days, memoizedEvents, memoizedInterests, memoizedTopics]);

  // Separate main and modifier events (like admin panel)
  const mainEvents = useMemo(() => dayEvents.filter(e => e.role === 'main'), [dayEvents]);
  const modifierEvents = useMemo(() => dayEvents.filter(e => e.role === 'modifier'), [dayEvents]);

  // Convert main events to session cards
  const sessions = useMemo(() => {
    return mainEvents.map(event => {
      const interest = memoizedInterests.find(i => i._id === event.interestId);

      // Check if event is currently live
      const isLive = currentTime >= event.start && currentTime <= event.end;

      // Format time display using browser's locale settings
      const eventTime = new Date(event.start).toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit'
      });

      // Find host (for now, use first participant or a mock host)
      const host = {
        name: "Jeffrey",
        avatar: MOCK_AVATAR_URL,
        isModerator: true,
        location: "Taiwan"
      };
      // TODO: Get real host from session participants when sessions are linked

      // Get modifiers for this main event's time period (max 3)
      const activeModifiers = modifierEvents
        .filter(modEvent => {
          // Check if modifier event overlaps with this main event's time period
          const modStart = new Date(modEvent.start);
          const modEnd = new Date(modEvent.end);
          const mainStart = new Date(event.start);
          const mainEnd = new Date(event.end);
          return modStart >= mainStart && modEnd <= mainEnd;
        })
        .slice(0, 3) // Limit to 3 modifiers for main pulse period
        .map((modEvent, index) => {
          const modInterest = memoizedInterests.find(i => i._id === modEvent.interestId);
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
          const modInterest = memoizedInterests.find(i => i._id === modEvent.interestId);
          return {
            label: modInterest?.name || 'Modifier',
            icon: modInterest?.icon || '',
            description: `${modInterest?.name || 'Modifier'} discussion from earlier today.`,
            isActive: index % 3 !== 2 // Make every third one inactive for demo
          };
        });

      // Mock participants
      const participants = {
        avatars: [MOCK_AVATAR_URL, MOCK_AVATAR_URL, MOCK_AVATAR_URL],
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
        image: `https://picsum.photos/seed/${event._id}/800/600`,
        modifiers: activeModifiers,
        eventId: event._id,
        participants,
        isLive,
        provider: isLive ? undefined : "TED Ed",
        historicalModifiers
      };
    });
  }, [mainEvents, modifierEvents, memoizedInterests, currentTime]);

  return (
    <div className="p-10 space-y-10 max-w-7xl mx-auto">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary text-primary-foreground flex items-center justify-center shadow-xl shadow-primary/10">
              <HugeiconsIcon icon={Calendar01Icon} className="size-6" />
            </div>
            <h1 className="text-4xl font-black text-foreground tracking-tight">Pulse Schedule</h1>
          </div>
          <p className="text-muted-foreground font-medium ml-1">Plan your week. Expand your horizons.</p>
        </div>

        <div className="flex bg-muted p-1.5 ring-1 ring-border">
          <button
            onClick={() => setMode("planner")}
            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold transition-all ${mode === "planner" ? "bg-card text-primary shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground"
              }`}
          >
            <HugeiconsIcon icon={Note01Icon} className="size-5" />
            Planner
          </button>
          <button
            onClick={() => setMode("adventurer")}
            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold transition-all ${mode === "adventurer" ? "bg-card text-primary shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground"
              }`}
          >
            <HugeiconsIcon icon={Compass01Icon} className="size-5" />
            Adventurer
          </button>
        </div>
      </div>

      {mode === "planner" ? (
        <PlannerMode
          days={days}
          activeDay={activeDay}
          onDaySelect={setActiveDay}
          isDataLoaded={!!(memoizedInterests.length && memoizedTopics.length && memoizedEvents.length)}
          sessions={sessions}
          holidays={holidays}
        />
      ) : (
        <AdventurerMode
          dayEvents={dayEvents}
          memoizedInterests={memoizedInterests}
          memoizedTopics={memoizedTopics}
          memoizedEvents={memoizedEvents}
          currentTime={currentTime}
        />
      )}
    </div>
  );
}

export default function TimetablePage() {
  return (
    <Suspense fallback={<div className="p-10">Loading...</div>}>
      <TimetablePageContent />
    </Suspense>
  );
}
