'use client';

import { useState, memo, useEffect, useMemo, useRef } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  SparklesIcon,
  Calendar01Icon,
  Clock01Icon,
  ActivitySparkIcon,
  Home01Icon,
} from '@hugeicons/core-free-icons';
import { EventEditDialog } from './EventEditDialog';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { CalendarDayRectangular } from "@/components/CalendarDayRectangular";
import { useRouter, useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getUTCDayStart, isUTCPastDay, isSlotInPast } from '@/lib/utc-utils';
import { MAIN_SLOTS, MODIFIER_SLOTS, SESSIONS_PER_PULSE, BYPASS_TIME_RESTRICTIONS_FOR_ADMIN } from './constants';
import { PulseSubsection } from './PulseSubsection';
import { ModifierSlot } from './ModifierSlot';

// ── Types ───────────────────────────────────────────────────────────────────────
type Event = Doc<"events">;
type Topic = Doc<"topics">;

// ── Header Component ────────────────────────────────────────────────────────────
function DaySchedulePanelHeaderComponent({
  currentDate,
  today,
  mode,
  onJumpToToday,
}: {
  currentDate: Date;
  today: Date;
  mode: 'admin' | 'moderator';
  onJumpToToday: () => void;
}) {
  const [nowUTC, setNowUTC] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNowUTC(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [generating, setGenerating] = useState(false);
  const [genResult, setGenResult] = useState<string | null>(null);

  const isCurrentDayPast = isUTCPastDay(currentDate);

  const handleGenerate = async () => {
    if (isCurrentDayPast) {
      setGenResult('⚠ No generation for past dates');
      return;
    }
    setGenerating(true);
    setGenResult(null);
    try {
      const res = await fetch('/admin/api/generate-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'seed-day', date: currentDate.toISOString() }),
      });
      const data = await res.json();
      if (data.success) {
        setGenResult(`✓ Created ${data.created} slots`);
      } else {
        setGenResult(`⚠ ${data.error ?? 'Error'}`);
      }
    } catch {
      setGenResult('✗ Request failed');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="flex items-center justify-between bg-muted/20 p-6 rounded-3xl border border-border/50">
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 bg-primary text-primary-foreground flex items-center justify-center shadow-2xl shadow-primary/30 rounded-2xl rotate-3">
          <HugeiconsIcon icon={Calendar01Icon} className="size-8" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-foreground uppercase tracking-tighter">Day Pulse Planner</h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-background border rounded-md shadow-sm">
              <HugeiconsIcon icon={Clock01Icon} className="size-3 text-primary animate-pulse" />
              <span className="text-xs font-mono font-black text-foreground antialiased text-nowrap">
                {nowUTC.toISOString().split('T')[1].split('.')[0]} <span className="opacity-40 ml-0.5">UTC</span>
              </span>
              <span className="text-[9px] font-bold text-muted-foreground ml-1 border-l pl-1.5">
                Local: {nowUTC.getTimezoneOffset() > 0 ? '-' : '+'}{Math.abs(nowUTC.getTimezoneOffset() / 60)}h
              </span>
            </div>
            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest opacity-40">System Time Context</p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {genResult && (
          <Badge variant="outline" className="text-[10px] font-black uppercase bg-background px-3 py-1 animate-in fade-in slide-in-from-right-3">
            {genResult}
          </Badge>
        )}
        <Button
          onClick={onJumpToToday}
          disabled={currentDate.toDateString() === today.toDateString()}
          size="lg"
          variant="outline"
          className="font-black uppercase tracking-tighter"
        >
          <HugeiconsIcon icon={Home01Icon} className="mr-2 size-5" />
          Jump to Today
        </Button>
        {mode === 'admin' && (
          <Button
            onClick={handleGenerate}
            disabled={generating || isCurrentDayPast}
            size="lg"
            className="font-black uppercase tracking-tighter shadow-xl shadow-primary/20"
          >
            <HugeiconsIcon icon={SparklesIcon} className="mr-2 size-5" />
            {generating ? 'Syncing...' : 'Autofill Day'}
          </Button>
        )}
      </div>
    </div>
  );
}

const DaySchedulePanelHeader = memo(DaySchedulePanelHeaderComponent);

// ── Date Navigation Component ───────────────────────────────────────────────────
function DaySchedulePanelDateNavigationComponent({
  currentDate,
  today,
  fetchRange,
  setCurrentDate,
}: {
  currentDate: Date;
  today: Date;
  fetchRange: { from: number; to: number };
  setCurrentDate: (date: Date) => void;
}) {
  const holidays = useQuery(api.holidays.list, {
    from: new Date(fetchRange.from).toISOString().split('T')[0],
    to: new Date(fetchRange.to).toISOString().split('T')[0],
  }) || [];

  const dayHolidays = useMemo(() => {
    const dateStr = currentDate.toISOString().split('T')[0];
    return holidays.filter(h => h.date === dateStr);
  }, [holidays, currentDate]);

  const isCurrentDayPast = isUTCPastDay(currentDate);

  const navigateDay = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction === 'prev' ? -1 : 1));

    const maxFuture = new Date(today);
    maxFuture.setUTCDate(maxFuture.getUTCDate() + 14);
    maxFuture.setUTCHours(23, 59, 59, 999);

    if (direction === 'next' && newDate > maxFuture) return;

    setCurrentDate(newDate);
  };

  return (
    <div className="flex items-center gap-4 group">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => navigateDay('prev')}
        className="h-24 w-12 hover:bg-primary/10 transition-colors border shadow-sm rounded-xl"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} className="size-6" />
      </Button>

      <div className="flex-1 relative">
        <CalendarDayRectangular
          date={currentDate.toISOString().split('T')[0]}
          holidays={dayHolidays}
          className="w-full h-24 border shadow-md"
          isSelected={false}
        />
        {isCurrentDayPast && (
          <div className="absolute top-2 right-2">
            <Badge variant="secondary" className="text-[10px] font-black uppercase bg-muted/40 text-muted-foreground backdrop-blur-sm">Historical</Badge>
          </div>
        )}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => navigateDay('next')}
        className={cn(
          "h-24 w-12 hover:bg-primary/10 transition-colors border shadow-sm rounded-xl",
          (() => {
            const maxFuture = new Date(today);
            maxFuture.setUTCDate(maxFuture.getUTCDate() + 14);
            maxFuture.setUTCHours(23, 59, 59, 999);
            return currentDate >= maxFuture ? "opacity-20 cursor-not-allowed" : "";
          })()
        )}
        disabled={(() => {
          const maxFuture = new Date(today);
          maxFuture.setUTCDate(maxFuture.getUTCDate() + 14);
          maxFuture.setUTCHours(23, 59, 59, 999);
          return currentDate >= maxFuture;
        })()}
      >
        <HugeiconsIcon icon={ArrowRight01Icon} className="size-6" />
      </Button>
    </div>
  );
}

const DaySchedulePanelDateNavigation = memo(DaySchedulePanelDateNavigationComponent);

// ── Main Component ──────────────────────────────────────────────────────────────
function DaySchedulePanelComponent({
  today,
  mode,
}: {
  today: Date;
  mode: 'admin' | 'moderator';
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentUser = useQuery(api.users.currentUser);
  const allUsers = useQuery(api.users.list) || [];
  const interests = useQuery(api.interests.list) || [];

  const [currentDate, setCurrentDate] = useState(() => {
    const dateParam = searchParams.get('date');
    if (dateParam) {
      const parsedDate = new Date(dateParam);
      if (!isNaN(parsedDate.getTime())) return parsedDate;
    }
    return today;
  });

  // Dynamic range management for event fetching
  const [fetchRange, setFetchRange] = useState(() => {
    const start = new Date(today);
    start.setUTCDate(start.getUTCDate() - 7);
    const end = new Date(today);
    end.setUTCDate(end.getUTCDate() + 14);
    return { from: start.getTime(), to: end.getTime() };
  });

  const events = useQuery(api.events.listRange, {
    from: fetchRange.from,
    to: fetchRange.to,
  });

  // Derive relevant interest IDs from fetched events
  const relevantInterestIds = useMemo(() => {
    if (!events) return [];
    const ids = new Set<Id<'interests'>>();
    events.forEach(e => ids.add(e.interestId));
    return Array.from(ids);
  }, [events]);

  // Only fetch topics matching the day's relevant interest IDs
  const topics = useQuery(
    api.topics.listByInterestIds,
    relevantInterestIds.length > 0
      ? { interestIds: relevantInterestIds }
      : { interestIds: [] }
  ) || [];

  // Update fetch range as user navigates
  useEffect(() => {
    const time = currentDate.getTime();
    if (time < fetchRange.from + (24 * 60 * 60 * 1000)) {
      // Load 1 extra week in past
      setFetchRange(prev => ({
        ...prev,
        from: prev.from - (7 * 24 * 60 * 60 * 1000)
      }));
    }
  }, [currentDate, fetchRange.from]);

  const updateEvent = useMutation(api.events.updateEvent);
  useEffect(() => {
    const dateString = currentDate.toISOString().split('T')[0];
    if (searchParams.get('date') !== dateString) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('date', dateString);
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [currentDate, router, searchParams]);

  // Scroll tracking for active pulses
  const [activePulseIds, setActivePulseIds] = useState<string[]>([]);
  const pulseRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const visibilityMap = useRef<{ [key: string]: number }>({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Update the persistent visibility map with the most recent ratios
        entries.forEach(entry => {
          const id = entry.target.getAttribute('data-pulse-id');
          if (id) {
            visibilityMap.current[id] = entry.isIntersecting ? entry.intersectionRatio : 0;
          }
        });

        // Determine all pulses that are substantially visible (> 0)
        // We include anything that is intersecting to ensure multi-pulse highlighting works as requested
        const visibleIds = Object.entries(visibilityMap.current)
          .filter(([_, ratio]) => ratio > 0.1) // 10%+ visible to be considered "active"
          .map(([id]) => id);

        // If nothing is visible (e.g. scrolling fast), fallback to the highest ratio (even if small)
        if (visibleIds.length === 0) {
          const mostVisible = Object.entries(visibilityMap.current)
            .sort(([, a], [, b]) => b - a)[0];

          if (mostVisible && mostVisible[1] > 0) {
            setActivePulseIds([mostVisible[0]]);
            return;
          }
        }

        setActivePulseIds(visibleIds);
      },
      {
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0],
        rootMargin: '-80px 0px -20% 0px' // Clear navbar, leave space at bottom for better focus
      }
    );

    Object.values(pulseRefs.current).forEach(ref => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [events]);

  const activePulseSlots = MAIN_SLOTS.filter(s => activePulseIds.includes(s.id));

  const [dialogState, setDialogState] = useState<
    { mode: 'create'; start: number; role?: 'main' | 'modifier'; } | { mode: 'edit'; event: Event; readOnly?: boolean } | null
  >(null);

  const startOfDay = getUTCDayStart(currentDate);
  const endOfDay = new Date(startOfDay);
  endOfDay.setUTCHours(23, 59, 59, 999);

  const dayEvents = useMemo(() =>
    events?.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate >= startOfDay && eventDate <= endOfDay;
    }) || [],
    [events, startOfDay, endOfDay]
  );

  // Separate main and modifier events
  const mainEvents = useMemo(() => dayEvents.filter(e => e.role === 'main'), [dayEvents]);
  const modifierEvents = useMemo(() => dayEvents.filter(e => e.role === 'modifier'), [dayEvents]);

  // Map main events by their starting hour
  const mainEventsByHour = useMemo(() => {
    const map = new Map<number, Event>();
    mainEvents.forEach(event => {
      const hour = new Date(event.start).getUTCHours();
      map.set(hour, event);
    });
    return map;
  }, [mainEvents]);

  // Map modifier events by their starting hour
  const modEventsByHour = useMemo(() => {
    const map = new Map<number, Event>();
    modifierEvents.forEach(event => {
      const hour = new Date(event.start).getUTCHours();
      map.set(hour, event);
    });
    return map;
  }, [modifierEvents]);

  const jumpToToday = () => {
    setCurrentDate(new Date(today));
  };

  const handleAssignTopic = async (eventId: Id<'events'>, topicId: Id<'topics'>, slotIndex: number) => {
    const event = dayEvents.find(e => e._id === eventId);
    if (!event) return;

    const newTopicIds: (Id<'topics'> | null)[] = [...event.topicIds];
    // Fill with nulls if event topicIds is shorter than slotIndex
    while (newTopicIds.length <= slotIndex) {
      newTopicIds.push(null);
    }
    newTopicIds[slotIndex] = topicId;

    try {
      await updateEvent({
        id: eventId,
        interestId: event.interestId,
        topicIds: newTopicIds,
        status: event.status,
        role: event.role
      });
    } catch (error) {
      console.error('Failed to assign topic:', error);
    }
  };

  const createEventWithTopic = useMutation(api.events.createEventWithTopic);

  const handleCreateEventWithTopic = async (hour: number, role: 'main' | 'modifier', topicId?: Id<'topics'>, slotIndex?: number) => {
    if (topicId === undefined || slotIndex === undefined) {
      const stamp = new Date(currentDate);
      stamp.setUTCHours(hour, 0, 0, 0);
      setDialogState({ mode: 'create', start: stamp.getTime(), role });
      return;
    }

    const start = new Date(currentDate);
    start.setUTCHours(hour, 0, 0, 0);
    const durationHours = role === 'main' ? 6 : 2;

    await createEventWithTopic({
      start: start.getTime(),
      end: start.getTime() + (durationHours * 60 * 60 * 1000),
      topicId,
      slotIndex,
      role,
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <DaySchedulePanelHeader
        currentDate={currentDate}
        today={today}
        mode={mode}
        onJumpToToday={jumpToToday}
      />

      <DaySchedulePanelDateNavigation
        currentDate={currentDate}
        today={today}
        fetchRange={fetchRange}
        setCurrentDate={setCurrentDate}
      />

      {/* 2-Column Layout: Pulses | Modifiers */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
        {/* Left/Center: Main Pulse Subsections */}
        <div className="space-y-5">
          <div className="flex items-center gap-2 px-1">
            <HugeiconsIcon icon={ActivitySparkIcon} className="size-4 text-primary" />
            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Main Pulses · Session Plan</span>
          </div>

          {MAIN_SLOTS.map(slot => (
            <div
              key={slot.id}
              ref={el => { pulseRefs.current[slot.id] = el; }}
              data-pulse-id={slot.id}
              className="scroll-mt-24"
            >
              <PulseSubsection
                slot={slot}
                event={mainEventsByHour.get(slot.startHour) || null}
                allTopics={topics || []}
                interests={interests}
                modifierEvents={modifierEvents}
                dayEvents={dayEvents}
                currentDate={currentDate}
                currentUser={currentUser || null}
                mode={mode}
                onEditEvent={(ev) => {
                  const eventCanEdit = mode === 'admin' || ev.ownerId === currentUser?._id;
                  setDialogState({ mode: 'edit', event: ev, readOnly: !eventCanEdit });
                }}
                onAssignTopic={handleAssignTopic}
                onCreateEvent={handleCreateEventWithTopic}
                allUsers={allUsers}
              />
            </div>
          ))}
        </div>

        {/* Right: Modifier Slots (sticky sidebar) */}
        <div className="space-y-4 sticky top-24 self-start max-h-[calc(100vh-12rem)] overflow-y-auto pr-2 pb-8">
          <div className="flex items-center gap-2 px-1">
            <HugeiconsIcon icon={ActivitySparkIcon} className="size-4 text-amber-600" />
            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">2h Modifiers</span>
            <Badge variant="secondary" className="text-[9px] font-bold ml-auto">{modifierEvents.length}/12</Badge>
          </div>

          <div className="space-y-2">
            {MODIFIER_SLOTS.map(slot => (
              <ModifierSlot
                key={slot.id}
                slot={slot}
                event={modEventsByHour.get(slot.hour) || null}
                interests={interests}
                topics={topics || []}
                isDisabled={isSlotInPast(slot.hour, currentDate) && !(mode === 'admin' && BYPASS_TIME_RESTRICTIONS_FOR_ADMIN)}
                mode={mode}
                isHighlighted={
                  activePulseSlots.some(s => slot.hour >= s.startHour && slot.hour < s.endHour)
                }
                onEdit={(ev) => {
                  const eventCanEdit = mode === 'admin' || ev.ownerId === currentUser?._id;
                  setDialogState({ mode: 'edit', event: ev, readOnly: !eventCanEdit });
                }}
                onCreate={handleCreateEventWithTopic}
              />
            ))}
          </div>
        </div>
      </div>

      {dialogState && (
        <EventEditDialog
          mode={dialogState.mode}
          event={'event' in dialogState ? dialogState.event : undefined}
          readOnly={'readOnly' in dialogState ? (dialogState as any).readOnly : false}
          initialStart={'start' in dialogState ? dialogState.start : undefined}
          initialRole={'role' in dialogState ? dialogState.role : undefined}
          dayEvents={events || []}
          onClose={() => setDialogState(null)}
        />
      )}

    </div>
  );
}

export const DaySchedulePanel = memo(DaySchedulePanelComponent);