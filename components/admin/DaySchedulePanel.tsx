'use client';

import { useState, memo, useEffect, useMemo, useRef } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Add01Icon,
  SparklesIcon,
  Edit02Icon,
  Calendar01Icon,
  Clock01Icon,
  ActivitySparkIcon,
  ViewIcon,
  Home01Icon,
} from '@hugeicons/core-free-icons';
import { EventEditDialog } from './EventEditDialog';
import { TopicFormCalendarDialog } from './TopicFormCalendar';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { CalendarDayRectangular } from "@/components/CalendarDayRectangular";
import { useRouter, useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// ── Slot definitions ────────────────────────────────────────────────────────────

const MAIN_SLOTS = [
  { id: 'pulse-0', label: '00:00 – 06:00', startHour: 0, endHour: 6 },
  { id: 'pulse-1', label: '06:00 – 12:00', startHour: 6, endHour: 12 },
  { id: 'pulse-2', label: '12:00 – 18:00', startHour: 12, endHour: 18 },
  { id: 'pulse-3', label: '18:00 – 00:00', startHour: 18, endHour: 24 },
];

const MODIFIER_SLOTS = Array.from({ length: 12 }, (_, i) => {
  const hour = i * 2;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    id: `mod-${i}`,
    label: `${pad(hour)}:00`,
    hour,
    endHour: hour + 2,
  };
});

const SESSION_DURATION_MIN = 30;
const SESSIONS_PER_PULSE = (6 * 60) / SESSION_DURATION_MIN; // 12

// ── UTC utilities ───────────────────────────────────────────────────────────────

const getUTCDayStart = (date: Date) => {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

const isUTCToday = (date: Date) => {
  const today = getUTCDayStart(new Date());
  return getUTCDayStart(date).getTime() === today.getTime();
};

const isUTCPastDay = (date: Date) => {
  const today = getUTCDayStart(new Date());
  return getUTCDayStart(date).getTime() < today.getTime();
};

const isSlotInPast = (slotHour: number, date: Date) => {
  if (!isUTCToday(date)) return isUTCPastDay(date);
  return slotHour <= new Date().getUTCHours();
};

const pad = (n: number) => String(n % 24).padStart(2, '0');

// ── Types ───────────────────────────────────────────────────────────────────────

type Event = Doc<"events">;
type Topic = Doc<"topics">;
type Interest = Doc<"interests">;

// Find the modifier event that overlaps a given hour
function getActiveModifier(hour: number, modifierEvents: Event[]): Event | null {
  for (const ev of modifierEvents) {
    const evStartHour = new Date(ev.start).getUTCHours();
    const evEndHour = evStartHour + 2; // modifiers are 2h
    if (hour >= evStartHour && hour < evEndHour) {
      return ev;
    }
  }
  return null;
}

// ── Session Row ─────────────────────────────────────────────────────────────────

interface SessionRowProps {
  startHour: number;
  startMin: number;
  endHour: number;
  endMin: number;
  topic: Topic | null;
  mainInterest: Interest | null;
  modifierEvent: Event | null;
  modifierInterest: Interest | null;
  suggestedTopics: Topic[];
  isDisabled: boolean;
  onAssignTopic: (topicId: Id<'topics'>) => void;
  onCreateTopic: () => void;
}

function SessionRow({
  startHour, startMin, endHour, endMin,
  topic, mainInterest, modifierEvent, modifierInterest,
  suggestedTopics, isDisabled, onAssignTopic, onCreateTopic,
}: SessionRowProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const timeLabel = `${pad(startHour)}:${String(startMin).padStart(2, '0')} – ${pad(endHour)}:${String(endMin).padStart(2, '0')}`;

  return (
    <div className={cn(
      'group flex items-center gap-3 px-3 py-2 border-b border-border/40 transition-colors',
      isDisabled ? 'opacity-70 bg-muted/5' : 'hover:bg-muted/30',
    )}>
      {/* Time */}
      <span className="text-[10px] font-mono font-bold text-muted-foreground w-32 shrink-0 tracking-tight">
        {timeLabel} <span className="opacity-40 ml-1 font-normal italic">UTC</span>
      </span>

      {/* Modifier badge */}
      <div className={cn("w-28 shrink-0 transition-all", isDisabled && "grayscale-[0.5] opacity-80")}>
        {modifierInterest ? (
          <Badge variant="outline" className="text-[9px] font-black uppercase bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800 px-1.5 py-0 truncate max-w-full">
            {modifierInterest.icon} {modifierInterest.name}
          </Badge>
        ) : (
          <span className="text-[9px] text-muted-foreground/40 italic">no modifier</span>
        )}
      </div>

      {/* Topic */}
      <div className={cn("flex-1 min-w-0 transition-all", isDisabled && "grayscale-[0.5] opacity-80")}>
        {topic ? (
          <div className="flex items-center gap-2">
            <span className={cn(
              "text-sm font-semibold truncate",
              isDisabled ? "text-foreground/70" : "text-foreground"
            )}>
              {topic.icon} {topic.name}
            </span>
            {topic.difficulty && (
              <Badge variant="secondary" className="text-[8px] px-1 py-0 shrink-0 opacity-80">{topic.difficulty}</Badge>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground/50 italic">Unassigned</span>
            {!isDisabled && suggestedTopics.length > 0 && (
              <button
                onClick={() => setShowSuggestions(!showSuggestions)}
                className="text-[10px] font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
              >
                <HugeiconsIcon icon={ViewIcon} className="size-3" />
                {suggestedTopics.length} suggestions
              </button>
            )}
            {!isDisabled && (
              <button
                onClick={onCreateTopic}
                className="text-[10px] font-bold text-muted-foreground/60 hover:text-primary transition-colors flex items-center gap-1"
              >
                <HugeiconsIcon icon={Add01Icon} className="size-3" />
                Create Topic
              </button>
            )}
          </div>
        )}
      </div>

      {/* Intersection indicator */}
      {mainInterest && modifierInterest && (
        <div className="shrink-0">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" title="Interest intersection active" />
        </div>
      )}

      {/* Suggestion dropdown */}
      {showSuggestions && suggestedTopics.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 mx-3 bg-background border border-border rounded-lg shadow-xl p-2 space-y-1 max-h-40 overflow-y-auto">
          {suggestedTopics.map(t => (
            <button
              key={t._id}
              onClick={() => { onAssignTopic(t._id); setShowSuggestions(false); }}
              className="w-full flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-foreground rounded-md hover:bg-muted transition-colors text-left"
            >
              <span>{t.icon}</span>
              <span className="truncate">{t.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Pulse Subsection ────────────────────────────────────────────────────────────

interface PulseSubsectionProps {
  slot: typeof MAIN_SLOTS[number];
  event: Event | null;
  allTopics: Topic[];
  interests: Interest[];
  modifierEvents: Event[];
  currentDate: Date;
  onEditEvent: (event: Event) => void;
  onCreateEvent: (hour: number) => void;
  onAssignTopic: (eventId: Id<'events'>, topicId: Id<'topics'>, index: number) => void;
  onCreateTopic: (eventId: Id<'events'>, index: number, preSelectedIds: Id<'interests'>[]) => void;
}

function PulseSubsection({
  slot, event, allTopics, interests, modifierEvents,
  currentDate, onEditEvent, onCreateEvent, onAssignTopic, onCreateTopic,
}: PulseSubsectionProps) {
  const mainInterest = interests.find(i => i._id === event?.interestId) ?? null;
  const allDisabled = isSlotInPast(slot.startHour, currentDate);

  // Build session rows for this 6h pulse
  const sessionRows = useMemo(() => {
    const rows = [];
    for (let i = 0; i < SESSIONS_PER_PULSE; i++) {
      const totalMinutes = slot.startHour * 60 + i * SESSION_DURATION_MIN;
      const startH = Math.floor(totalMinutes / 60);
      const startM = totalMinutes % 60;
      const endTotalMin = totalMinutes + SESSION_DURATION_MIN;
      const endH = Math.floor(endTotalMin / 60);
      const endM = endTotalMin % 60;

      // Find the modifier active during this session
      const modEv = getActiveModifier(startH, modifierEvents);
      const modInterest = modEv ? (interests.find(i => i._id === modEv.interestId) ?? null) : null;

      // Assigned topic: distribute event.topicIds to session indices
      const assignedTopic = event && event.topicIds[i]
        ? allTopics.find(t => t._id === event.topicIds[i]) ?? null
        : null;

      // Suggested topics: filter by interest intersection
      const suggestedTopics = allTopics.filter(t => {
        if (!event) return false;
        const matchesMain = t.interestIds.includes(event.interestId);
        if (!modEv) return matchesMain;
        const matchesMod = t.interestIds.includes(modEv.interestId);
        return matchesMain && matchesMod;
      }).filter(t => !event?.topicIds.includes(t._id));

      rows.push({
        key: `session-${startH}-${startM}`,
        startH, startM, endH, endM,
        topic: assignedTopic,
        modEv, modInterest,
        suggestedTopics,
        disabled: isSlotInPast(startH, currentDate),
        index: i,
        preSelectedIds: [event?.interestId, modEv?.interestId].filter(Boolean) as Id<'interests'>[]
      });
    }
    return rows;
  }, [slot, event, allTopics, interests, modifierEvents, currentDate]);

  if (!event) {
    return (
      <div className="border border-dashed border-border/60 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-muted/10">
          <div className="flex items-center gap-2">
            <HugeiconsIcon icon={Clock01Icon} className="size-3.5 text-muted-foreground/50" />
            <span className="text-xs font-black text-muted-foreground/50 uppercase tracking-widest">{slot.label}</span>
          </div>
          <Badge variant="outline" className="text-[8px] font-black uppercase text-muted-foreground/40 border-border/40">
            Main Pulse
          </Badge>
        </div>
        <button
          onClick={() => !allDisabled && onCreateEvent(slot.startHour)}
          disabled={allDisabled}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-4 py-6 transition-colors',
            allDisabled ? 'opacity-30 cursor-not-allowed' : 'hover:bg-muted/20 cursor-pointer'
          )}
        >
          <HugeiconsIcon icon={Add01Icon} className="size-4 text-muted-foreground/50" />
          <span className="text-xs font-bold text-muted-foreground/50">Schedule a pulse interest</span>
        </button>
      </div>
    );
  }

  return (
    <div className="border border-border/60 rounded-xl overflow-hidden shadow-sm">
      {/* Pulse header */}
      <div
        className={cn(
          'flex items-center justify-between px-4 py-3 border-b border-border/40 cursor-pointer transition-colors',
          'bg-primary/5 hover:bg-primary/10'
        )}
        onClick={() => onEditEvent(event)}
      >
        <div className="flex items-center gap-3">
          <HugeiconsIcon icon={Clock01Icon} className="size-3.5 text-primary" />
          <span className="text-xs font-black text-muted-foreground uppercase tracking-widest leading-none flex items-center gap-1">
            {slot.label}
            <span className="opacity-30 font-normal italic lowercase h-3 leading-none">UTC</span>
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-base">{mainInterest?.icon || '📁'}</span>
            <span className="text-sm font-black text-foreground uppercase tracking-tight">{mainInterest?.name || 'Unknown'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[8px] font-black uppercase bg-primary/10 text-primary border-primary/20 px-1.5 py-0">
            Main Pulse
          </Badge>

          <HugeiconsIcon icon={Edit02Icon} className="size-3.5 opacity-0 group-hover:opacity-100 text-muted-foreground transition-opacity" />
        </div>
      </div>

      {/* Session rows */}
      <div className="divide-y divide-border/20">
        {sessionRows.map(row => (
          <div key={row.key} className="relative">
            <SessionRow
              startHour={row.startH}
              startMin={row.startM}
              endHour={row.endH}
              endMin={row.endM}
              topic={row.topic}
              mainInterest={mainInterest}
              modifierEvent={row.modEv}
              modifierInterest={row.modInterest}
              suggestedTopics={row.suggestedTopics}
              isDisabled={row.disabled}
              onAssignTopic={(topicId) => onAssignTopic(event._id, topicId, row.index)}
              onCreateTopic={() => onCreateTopic(event._id, row.index, row.preSelectedIds)}
            />
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-2 bg-muted/10 border-t border-border/40">
        <span className="text-[10px] font-bold text-muted-foreground">
          {event.topicIds.length} topic{event.topicIds.length !== 1 ? 's' : ''} assigned
        </span>
        <span className="text-[10px] text-muted-foreground/60">
          {SESSIONS_PER_PULSE} session slots
        </span>
      </div>
    </div>
  );
}

// ── Modifier Slot ───────────────────────────────────────────────────────────────

interface ModifierSlotProps {
  slot: typeof MODIFIER_SLOTS[number];
  event: Event | null;
  interests: Interest[];
  topics: Topic[];
  isDisabled: boolean;
  onEdit: (event: Event) => void;
  onCreate: (hour: number) => void;
  isHighlighted?: boolean;
}

function ModifierSlot({ slot, event, interests, topics, isDisabled, onEdit, onCreate, isHighlighted }: ModifierSlotProps) {
  const interest = interests.find(i => i._id === event?.interestId);
  const plannedTopics = topics.filter(t => event?.topicIds.includes(t._id));

  if (event) {
    return (
      <div
        className={cn(
          'group relative flex items-center gap-3 px-3 py-2.5 border rounded-lg transition-all',
          'border-border/40 bg-background dark:bg-muted/10',
          isDisabled ? 'opacity-70 bg-muted/10 cursor-not-allowed shadow-none' : 'hover:shadow-sm hover:border-amber-200/50 cursor-pointer'
        )}
        onClick={() => !isDisabled && onEdit(event)}
      >
        {isHighlighted && (
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400 rounded-r shadow-[0_0_8px_rgba(251,191,36,0.4)]" />
        )}
        <span className="text-[10px] font-mono font-black text-amber-600 dark:text-amber-400 w-16 shrink-0 leading-none">
          {slot.label}
          <span className="opacity-30 block text-[8px] font-normal italic lowercase leading-none mt-0.5">UTC</span>
        </span>
        <div className={cn("flex items-center gap-1.5 flex-1 min-w-0 transition-opacity", isDisabled && "opacity-70 grayscale-[0.5]")}>
          <span className="text-sm">{interest?.icon || '📁'}</span>
          <span className={cn("text-xs font-bold truncate", isDisabled ? "text-foreground/70" : "text-foreground")}>
            {interest?.name || 'Unknown'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {plannedTopics.length > 0 && (
            <span className={cn("text-[9px]", isDisabled ? "text-muted-foreground/60" : "text-muted-foreground")}>
              {plannedTopics.length}t
            </span>
          )}

        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'group relative flex items-center gap-3 px-3 py-2.5 border border-dashed rounded-lg transition-all',
        'border-border/40 bg-transparent',
        isDisabled ? 'opacity-20 cursor-not-allowed' : 'hover:border-amber-300 hover:bg-amber-50/30 dark:hover:bg-amber-950/10 cursor-pointer'
      )}
      onClick={() => !isDisabled && onCreate(slot.hour)}
    >
      {isHighlighted && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400/40 rounded-r" />
      )}
      <span className="text-[10px] font-mono font-bold text-muted-foreground/40 w-10 shrink-0">{slot.label}</span>
      <span className="text-[10px] text-muted-foreground/30 italic flex-1">Empty</span>
      {!isDisabled && <HugeiconsIcon icon={Add01Icon} className="size-3 text-muted-foreground/30" />}
    </div>
  );
}

// ── Main Component ──────────────────────────────────────────────────────────────

function DaySchedulePanelComponent({
  today,
}: {
  today: Date;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const interests = useQuery(api.interests.list) || [];
  const topics = useQuery(api.topics.list, {}) || [];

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

  const holidays = useQuery(api.holidays.list, {
    from: new Date(fetchRange.from).toISOString().split('T')[0],
    to: new Date(fetchRange.to).toISOString().split('T')[0],
  }) || [];

  // UTC clock state
  const [nowUTC, setNowUTC] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNowUTC(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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
  const createTopic = useMutation(api.topics.create);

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
    { mode: 'create'; start: number; fixedRole?: 'main' | 'modifier' } | { mode: 'edit'; event: Event } | null
  >(null);

  const [topicDialogState, setTopicDialogState] = useState<{
    eventId: Id<'events'>;
    slotIndex: number;
    preSelectedIds: Id<'interests'>[];
  } | null>(null);

  const [generating, setGenerating] = useState(false);
  const [genResult, setGenResult] = useState<string | null>(null);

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

  const dayHolidays = useMemo(() => {
    const dateStr = currentDate.toISOString().split('T')[0];
    return holidays.filter(h => h.date === dateStr);
  }, [holidays, currentDate]);

  const isCurrentDayPast = isUTCPastDay(currentDate);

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

  const handleGenerate = async () => {
    if (isCurrentDayPast) {
      setGenResult('⚠ No generation for past dates');
      return;
    }
    setGenerating(true);
    setGenResult(null);
    try {
      const res = await fetch('/api/generate-topics', {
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

  const navigateDay = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction === 'prev' ? -1 : 1));

    // Bounds check for future
    const maxFuture = new Date(today);
    maxFuture.setUTCDate(maxFuture.getUTCDate() + 14);
    maxFuture.setUTCHours(23, 59, 59, 999);

    if (direction === 'next' && newDate > maxFuture) return;

    setCurrentDate(newDate);
  };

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

  const handleCreateTopicForEvent = async (formData: Partial<Topic>) => {
    if (!topicDialogState) return;
    try {
      const topicId = await createTopic(formData as any);
      await handleAssignTopic(topicDialogState.eventId, topicId, topicDialogState.slotIndex);
      setTopicDialogState(null);
    } catch (error) {
      console.error('Failed to create and assign topic:', error);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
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
            onClick={jumpToToday}
            disabled={currentDate.toDateString() === today.toDateString()}
            size="lg"
            variant="outline"
            className="font-black uppercase tracking-tighter"
          >
            <HugeiconsIcon icon={Home01Icon} className="mr-2 size-5" />
            Jump to Today
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={generating || isCurrentDayPast}
            size="lg"
            className="font-black uppercase tracking-tighter shadow-xl shadow-primary/20"
          >
            <HugeiconsIcon icon={SparklesIcon} className="mr-2 size-5" />
            {generating ? 'Syncing...' : 'Autofill Day'}
          </Button>
        </div>
      </div>

      {/* Date Navigation */}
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
            isSelected={false} // Always "selected" in this view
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
                currentDate={currentDate}
                onEditEvent={(ev) => setDialogState({ mode: 'edit', event: ev })}
                onCreateEvent={(h) => {
                  const stamp = new Date(currentDate);
                  stamp.setUTCHours(h, 0, 0, 0);
                  setDialogState({ mode: 'create', start: stamp.getTime(), fixedRole: 'main' });
                }}
                onAssignTopic={handleAssignTopic}
                onCreateTopic={(eventId, index, preSelectedIds) => setTopicDialogState({ eventId, slotIndex: index, preSelectedIds })}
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
                isDisabled={isSlotInPast(slot.hour, currentDate)}
                isHighlighted={
                  activePulseSlots.some(s => slot.hour >= s.startHour && slot.hour < s.endHour)
                }
                onEdit={(ev) => setDialogState({ mode: 'edit', event: ev })}
                onCreate={(h) => {
                  const stamp = new Date(currentDate);
                  stamp.setUTCHours(h, 0, 0, 0);
                  setDialogState({ mode: 'create', start: stamp.getTime(), fixedRole: 'modifier' });
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {dialogState && (
        <EventEditDialog
          mode={dialogState.mode}
          event={'event' in dialogState ? dialogState.event : undefined}
          initialStart={'start' in dialogState ? dialogState.start : undefined}
          fixedRole={'fixedRole' in dialogState ? dialogState.fixedRole : undefined}
          dayEvents={events || []}
          onClose={() => setDialogState(null)}
        />
      )}

      {topicDialogState && (
        <TopicFormCalendarDialog
          interests={interests}
          dayEvents={dayEvents}
          preSelectedInterestIds={topicDialogState.preSelectedIds}
          onSubmit={handleCreateTopicForEvent}
          onCancel={() => setTopicDialogState(null)}
        />
      )}
    </div>
  );
}

export const DaySchedulePanel = memo(DaySchedulePanelComponent);