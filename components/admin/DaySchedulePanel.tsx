'use client';

import { useState, useCallback, memo, useEffect } from 'react';
import { useQuery } from 'convex/react';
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
  User02Icon,
  Target01Icon,
} from '@hugeicons/core-free-icons';
import { EventEditDialog } from './EventEditDialog';
import { Id, Doc } from '@/convex/_generated/dataModel';
import { useRouter, useSearchParams } from 'next/navigation';

const MAIN_SLOTS = [
  { id: 'slot-0', label: '00:00–06:00', hour: 0 },
  { id: 'slot-1', label: '06:00–12:00', hour: 6 },
  { id: 'slot-2', label: '12:00–18:00', hour: 12 },
  { id: 'slot-3', label: '18:00–00:00', hour: 18 },
];

const MODIFIER_SLOTS = [
  { id: 'mod-0', label: '02:00', hour: 2 },
  { id: 'mod-1', label: '04:00', hour: 4 },
  { id: 'mod-2', label: '08:00', hour: 8 },
  { id: 'mod-3', label: '10:00', hour: 10 },
  { id: 'mod-4', label: '14:00', hour: 14 },
  { id: 'mod-5', label: '16:00', hour: 16 },
  { id: 'mod-6', label: '20:00', hour: 20 },
  { id: 'mod-7', label: '22:00', hour: 22 },
];

// UTC utility functions
const getCurrentUTCHour = () => {
  return new Date().getUTCHours();
};

const getUTCDayStart = (date: Date) => {
  const utcDate = new Date(date);
  utcDate.setUTCHours(0, 0, 0, 0);
  return utcDate;
};

const isUTCToday = (date: Date) => {
  const today = new Date();
  const utcToday = getUTCDayStart(today);
  const utcDate = getUTCDayStart(date);
  return utcToday.getTime() === utcDate.getTime();
};

const isUTCPastDay = (date: Date) => {
  const today = new Date();
  const utcToday = getUTCDayStart(today);
  const utcDate = getUTCDayStart(date);
  return utcDate.getTime() < utcToday.getTime();
};

const isSlotInPast = (slotHour: number, date: Date) => {
  if (!isUTCToday(date)) return isUTCPastDay(date);
  const currentUTCHour = getCurrentUTCHour();
  return slotHour <= currentUTCHour;
};

type Event = Doc<"events">;

type Topic = Doc<"topics">;

interface EventSlotProps {
  event: Event | null;
  topics: Topic[];
  time: string;
  isMainSlot: boolean;
  onEdit: (event: Event) => void;
  onCreate: (timestamp: number) => void;
  isDisabled?: boolean;
}

function EventSlot({ event, topics, time, isMainSlot, onEdit, onCreate, isDisabled = false }: EventSlotProps) {
  const topicName = (id: Id<'topics'>) =>
    topics?.find(t => t._id === id)?.name ?? '…';

  // Get topic stats for visual indicators
  const mainTopicStats = useQuery(api.topics.getTopicActivationStats,
    event?.mainTopicId ? { topicId: event.mainTopicId, limit: 5 } : "skip"
  );

  const mainTopicSessionStats = useQuery(api.topics.getTopicSessionStats,
    event?.mainTopicId ? { topicId: event.mainTopicId, limit: 5 } : "skip"
  );

  const getActivationColor = (lastActivated?: number) => {
    if (!lastActivated) return 'border-green-200 bg-green-50';
    const now = new Date().getTime();
    const daysSince = (now - lastActivated) / (1000 * 60 * 60 * 24);
    if (daysSince < 7) return 'border-amber-200 bg-amber-50';
    if (daysSince < 30) return 'border-blue-200 bg-blue-50';
    return 'border-gray-200 bg-gray-50';
  };

  const getSessionSuccessColor = (sessionCount: number) => {
    if (sessionCount >= 20) return 'text-red-600';
    if (sessionCount >= 10) return 'text-amber-600';
    return 'text-green-600';
  };

  const getEfficiencyIndicator = (activationCount: number, sessionCount: number) => {
    if (activationCount === 0) return null;
    const rate = (sessionCount / activationCount) * 100;
    if (rate >= 70) return { color: 'text-green-600', label: 'High' };
    if (rate >= 40) return { color: 'text-amber-600', label: 'Medium' };
    return { color: 'text-red-600', label: 'Low' };
  };

  const mainTopic = topics?.find(t => t._id === event?.mainTopicId);

  if (event) {
    const efficiencyIndicator = mainTopicStats && mainTopicSessionStats 
      ? getEfficiencyIndicator(mainTopicStats.totalActivations, mainTopicSessionStats.totalSessions)
      : null;

    return (
      <div 
        className={`group relative bg-card border ${isMainSlot ? 'border-primary/30 shadow-lg shadow-primary/5' : 'border-border'} p-4 rounded-lg transition-all ${
          isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-xl cursor-pointer'
        } ${
          mainTopic ? getActivationColor(mainTopic.lastActivatedAsMainAt) : ''
        }`}
        role="button"
        tabIndex={isDisabled ? -1 : 0}
        onClick={() => !isDisabled && onEdit(event)}
        onKeyDown={(e) => {
          if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onEdit(event);
          }
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <HugeiconsIcon icon={Clock01Icon} className="size-4 text-muted-foreground" />
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{time}</span>
              {isMainSlot && (
                <span className="px-2 py-0.5 bg-primary/10 text-primary text-[8px] font-bold uppercase rounded">
                  Main Pulse
                </span>
              )}
              {isDisabled && (
                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[8px] font-bold uppercase rounded">
                  Past
                </span>
              )}
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-foreground leading-tight">
                {topicName(event.mainTopicId)}
              </p>
              {event.modifierIds.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {event.modifierIds.slice(0, 2).map(mid => (
                    <span key={mid} className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded font-medium">
                      {topicName(mid).split(' ').slice(0, 2).join(' ')}
                    </span>
                  ))}
                  {event.modifierIds.length > 2 && (
                    <span className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded font-medium">
                      +{event.modifierIds.length - 2}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Session Success Indicator */}
            {mainTopicSessionStats && (
              <div className="flex items-center gap-1">
                <HugeiconsIcon icon={User02Icon} className="size-3" />
                <span className={`text-xs font-medium ${getSessionSuccessColor(mainTopicSessionStats.totalSessions)}`}>
                  {mainTopicSessionStats.totalSessions}
                </span>
              </div>
            )}
            
            {/* Efficiency Indicator */}
            {efficiencyIndicator && (
              <div className="flex items-center gap-1">
                <HugeiconsIcon icon={Target01Icon} className="size-3" />
                <span className={`text-xs font-medium ${efficiencyIndicator.color}`}>
                  {efficiencyIndicator.label}
                </span>
              </div>
            )}
            
            <span className={`text-xs px-2 py-1 rounded font-medium ${
              event.status === 'upcoming' ? 'bg-blue-100 text-blue-700' :
              event.status === 'active' ? 'bg-green-100 text-green-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {event.status}
            </span>
            {!isDisabled && (
              <button className="opacity-0 group-hover:opacity-100 p-1 hover:text-primary transition-all">
                <HugeiconsIcon icon={Edit02Icon} className="size-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`group bg-muted/30 border-2 border-dashed border-border/50 p-4 rounded-lg transition-all ${
        isDisabled ? 'opacity-40 cursor-not-allowed' : 'hover:border-primary/30 hover:bg-muted/50 cursor-pointer'
      }`}
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      onClick={() => !isDisabled && onCreate(Date.now())}
      onKeyDown={(e) => {
        if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onCreate(Date.now());
        }
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HugeiconsIcon icon={Clock01Icon} className="size-4 text-muted-foreground/60" />
          <span className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider">{time}</span>
          {isMainSlot && (
            <span className="px-2 py-0.5 bg-muted/50 text-muted-foreground text-[8px] font-bold uppercase rounded">
              Main Pulse
            </span>
          )}
          {isDisabled && (
            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[8px] font-bold uppercase rounded">
              Past
            </span>
          )}
        </div>
        {!isDisabled && (
          <button className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground/60 hover:text-primary transition-all">
            <HugeiconsIcon icon={Add01Icon} className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}

function DaySchedulePanelComponent({ 
  today, events, topics 
}: { 
  today: Date; 
  events: Event[] | undefined; 
  topics: Topic[] | undefined 
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Initialize currentDate from URL or use today as fallback
  const [currentDate, setCurrentDate] = useState(() => {
    const dateParam = searchParams.get('date');
    if (dateParam) {
      const parsedDate = new Date(dateParam);
      if (!isNaN(parsedDate.getTime())) {
        return parsedDate;
      }
    }
    return today;
  });
  
  // Memoized router function to prevent infinite loop
  const updateURL = useCallback((date: Date) => {
    const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD format
    const currentUrlDate = searchParams.get('date');
    
    // Only update URL if the date is different to prevent infinite loop
    if (currentUrlDate !== dateString) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('date', dateString);
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [router, searchParams]);
  
  // Update URL when currentDate changes
  useEffect(() => {
    updateURL(currentDate);
  }, [currentDate, updateURL]);
  const [dialogState, setDialogState] = useState<
    { mode: 'create'; start: number } | { mode: 'edit'; event: Event } | null
  >(null);
  const [generating, setGenerating] = useState(false);
  const [genResult, setGenResult] = useState<string | null>(null);

  // Fetch events for current day (using UTC)
  const startOfDay = getUTCDayStart(currentDate);
  const endOfDay = new Date(startOfDay);
  endOfDay.setUTCHours(23, 59, 59, 999);

  // Filter events for current day (using UTC)
  const dayEvents = events?.filter(event => {
    const eventDate = new Date(event.start);
    const utcEventDate = new Date(eventDate);
    return utcEventDate >= startOfDay && utcEventDate <= endOfDay;
  }) || [];

  // Determine if current day is in the past (UTC)
  const isCurrentDayPast = isUTCPastDay(currentDate);
  
  // Determine if slots should be disabled based on UTC time
  const isSlotDisabled = useCallback((slotHour: number) => {
    return isSlotInPast(slotHour, currentDate);
  }, [currentDate]);

  // Create lookup maps - group events by hour for easier matching
  const eventsByHour = new Map<number, Event>();
  dayEvents.forEach(event => {
    const eventDate = new Date(event.start);
    const eventHour = eventDate.getUTCHours();
    eventsByHour.set(eventHour, event);
  });
  
  // Log all events with their details
  dayEvents.forEach(event => {
    const eventDate = new Date(event.start);
    const mainTopic = topics?.find(t => t._id === event.mainTopicId);
    console.log(`Event at ${eventDate.getUTCHours()}:00 - Main: ${mainTopic?.name || 'Unknown'} (${event.status})`);
    if (event.modifierIds.length > 0) {
      const modifierNames = event.modifierIds.map(id => 
        topics?.find(t => t._id === id)?.name || 'Unknown'
      );
      console.log(`  Modifiers: ${modifierNames.join(', ')}`);
    }
  });

  const getEventForSlot = (hour: number): Event | null => {
    return eventsByHour.get(hour) || null;
  };

  const handleEventEdit = useCallback((event: Event) => {
    setDialogState({ mode: 'edit', event });
  }, []);

  const handleEventCreate = useCallback((hour: number) => {
    // Prevent creation for disabled slots
    if (isSlotDisabled(hour)) {
      return;
    }
    const timestamp = new Date(currentDate);
    timestamp.setUTCHours(hour, 0, 0, 0);
    setDialogState({ mode: 'create', start: timestamp.getTime() });
  }, [currentDate, isSlotDisabled]);

  const handleGenerate = useCallback(async () => {
    // Prevent generation for past days
    if (isCurrentDayPast) {
      setGenResult('⚠ Cannot generate events for past dates');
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
        setGenResult(`✓ Created ${data.created} events for ${currentDate.toLocaleDateString()}`);
      } else {
        setGenResult(`⚠ ${data.error ?? 'Unknown error'}`);
      }
    } catch {
      setGenResult('✗ Request failed.');
    } finally {
      setGenerating(false);
    }
  }, [currentDate, isCurrentDayPast]);

  const navigateDay = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  const formatDateString = (date: Date) => {
    return date.toLocaleDateString('default', { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="p-10 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary text-primary-foreground flex items-center justify-center shadow-xl shadow-primary/10">
            <HugeiconsIcon icon={Calendar01Icon} className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-foreground tracking-tight">Day Schedule</h1>
            <p className="text-muted-foreground font-medium">Manage daily Pulse events and modifiers</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {genResult && (
            <span className="text-xs text-muted-foreground border border-border px-3 py-1.5">{genResult}</span>
          )}
          <button
            onClick={handleGenerate}
            disabled={generating || isCurrentDayPast}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
            title={isCurrentDayPast ? 'Cannot generate events for past dates' : ''}
          >
            <HugeiconsIcon icon={SparklesIcon} className="size-4" />
            {generating ? 'Generating…' : 'Fill Day'}
          </button>
        </div>
      </div>

      {/* Date Navigation with UTC Clock */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigateDay('prev')}
          className="p-2 hover:bg-muted transition-colors border border-border rounded-lg"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
        </button>
        <div className="flex-1 text-center">
          <h2 className={`text-xl font-bold ${isCurrentDayPast ? 'text-gray-500' : 'text-foreground'}`}>
            {formatDateString(currentDate)}
            {isCurrentDayPast && (
              <span className="ml-2 px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-bold uppercase rounded">
                Past Day
              </span>
            )}
          </h2>
          {/* UTC Clock */}
          <div className="mt-2 flex items-center justify-center gap-2">
            <HugeiconsIcon icon={Clock01Icon} className="size-3 text-muted-foreground" />
            <span className="text-sm font-mono text-muted-foreground">
              UTC: {new Date().getUTCHours().toString().padStart(2, '0')}:{new Date().getUTCMinutes().toString().padStart(2, '0')}
            </span>
          </div>
        </div>
        <button
          onClick={() => navigateDay('next')}
          className="p-2 hover:bg-muted transition-colors border border-border rounded-lg"
        >
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
        </button>
      </div>

      {/* Main Event Slots */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <HugeiconsIcon icon={ActivitySparkIcon} className="size-5 text-primary" />
          <h3 className="text-lg font-black text-foreground">Main 6-Hour Pulses</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MAIN_SLOTS.map((slot) => (
            <EventSlot
              key={slot.id}
              event={getEventForSlot(slot.hour)}
              topics={topics ?? []}
              time={slot.label}
              isMainSlot={true}
              onEdit={handleEventEdit}
              onCreate={() => handleEventCreate(slot.hour)}
              isDisabled={isSlotDisabled(slot.hour)}
            />
          ))}
        </div>
      </div>

      {/* Modifier Slots */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <HugeiconsIcon icon={ActivitySparkIcon} className="size-5 text-amber-600" />
          <h3 className="text-lg font-black text-foreground">2-Hour Modifiers</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {MODIFIER_SLOTS.map((slot) => (
            <EventSlot
              key={slot.id}
              event={getEventForSlot(slot.hour)}
              topics={topics ?? []}
              time={slot.label}
              isMainSlot={false}
              onEdit={handleEventEdit}
              onCreate={() => handleEventCreate(slot.hour)}
              isDisabled={isSlotDisabled(slot.hour)}
            />
          ))}
        </div>
      </div>

      {/* Event Edit Dialog */}
      {dialogState && (
        <EventEditDialog
          mode={dialogState.mode}
          event={'event' in dialogState ? dialogState.event : undefined}
          initialStart={'start' in dialogState ? dialogState.start : undefined}
          topics={topics ?? []}
          onClose={() => setDialogState(null)}
        />
      )}
    </div>
  );
}

export const DaySchedulePanel = memo(DaySchedulePanelComponent, (prevProps, nextProps) => {
  return (
    prevProps.today.getTime() === nextProps.today.getTime() &&
    prevProps.events === nextProps.events &&
    prevProps.topics === nextProps.topics
  );
});