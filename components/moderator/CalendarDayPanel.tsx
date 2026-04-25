'use client';

import { useState, memo, useEffect, useMemo } from 'react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Add01Icon,
  Edit02Icon,
  Calendar01Icon,
  Clock01Icon,
  ViewIcon,
} from '@hugeicons/core-free-icons';
import { EventEditDialog } from './EventEditDialog';
import { Doc, Id } from '@/convex/_generated/dataModel';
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
  interest: Interest | null;
  canEdit: boolean;
  onEdit: () => void;
}

const SessionRow: React.FC<SessionRowProps> = memo(({
  startHour,
  startMin,
  endHour,
  endMin,
  topic,
  interest,
  canEdit,
  onEdit,
}) => {
  const startTime = `${pad(startHour)}:${pad(startMin)}`;
  const endTime = `${pad(endHour)}:${pad(endMin)}`;

  return (
    <div className="flex items-center gap-2 py-1 px-2 rounded hover:bg-muted/50 transition-colors group">
      <div className="text-xs text-muted-foreground font-mono w-12">
        {startTime}
      </div>
      <div className="text-xs text-muted-foreground">→</div>
      <div className="text-xs text-muted-foreground font-mono w-12">
        {endTime}
      </div>
      
      <div className="flex-1 min-w-0">
        {topic && (
          <div className="text-sm font-medium truncate">{topic.name}</div>
        )}
        {interest && !topic && (
          <div className="text-sm text-muted-foreground truncate">{interest.name}</div>
        )}
      </div>

      {canEdit && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onEdit}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <HugeiconsIcon icon={Edit02Icon} className="w-3 h-3" />
        </Button>
      )}
    </div>
  );
});

SessionRow.displayName = 'SessionRow';

// ── Main Component ─────────────────────────────────────────────────────────────

interface CalendarDayPanelProps {
  today: Date;
}

export const DaySchedulePanel: React.FC<CalendarDayPanelProps> = ({ today }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentDate, setCurrentDate] = useState(today);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  // Dynamic range management for event fetching
  const [fetchRange, setFetchRange] = useState(() => {
    const start = new Date(today);
    start.setUTCDate(start.getUTCDate() - 7);
    const end = new Date(today);
    end.setUTCDate(end.getUTCDate() + 14);
    return { from: start.getTime(), to: end.getTime() };
  });

  // Use moderator-specific query to get only their events
  const events = useQuery(api.events.listMyEvents);

  // Get interests and topics for data resolution
  const allInterests = useQuery(api.interests.list);
  const allTopics = useQuery(api.topics.list, {});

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
      // Load 1 extra week in past - use setTimeout to avoid synchronous setState
      setTimeout(() => {
        setFetchRange(prev => ({
          ...prev,
          from: prev.from - (7 * 24 * 60 * 60 * 1000)
        }));
      }, 0);
    }
  }, [currentDate, fetchRange.from]);

  
  useEffect(() => {
    const dateString = currentDate.toISOString().split('T')[0];
    if (searchParams.get('date') !== dateString) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('date', dateString);
      router.push(`${window.location.pathname}?${params.toString()}`, { scroll: false });
    }
  }, [currentDate, searchParams, router]);

  // Navigation
  const navigateDay = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setUTCDate(newDate.getUTCDate() - 1);
    } else {
      newDate.setUTCDate(newDate.getUTCDate() + 1);
    }
    setCurrentDate(newDate);
  };

  const navigateToday = () => {
    setCurrentDate(new Date());
  };

  // Event handlers
  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    setIsEditDialogOpen(true);
  };

  const handleCreateEvent = (slot: typeof MAIN_SLOTS[0] | typeof MODIFIER_SLOTS[0], role: 'main' | 'modifier') => {
    const start = new Date(currentDate);
    start.setUTCHours(slot.startHour, 0, 0, 0);
    const end = new Date(currentDate);
    end.setUTCHours(slot.endHour, 0, 0, 0);

    setSelectedEvent({
      _id: '' as Id<"events">,
      interestId: '' as Id<"interests">,
      topicIds: [],
      role,
      start: start.getTime(),
      end: end.getTime(),
      status: 'upcoming',
      revealed: role === 'main',
    });
    setIsEditDialogOpen(true);
  };

  // Filter events for current day
  const startOfDay = useMemo(() => getUTCDayStart(currentDate), [currentDate]);
  const endOfDay = useMemo(() => {
    const end = new Date(startOfDay);
    end.setUTCHours(23, 59, 59, 999);
    return end;
  }, [startOfDay]);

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

  // Create lookup maps for data resolution
  const interestMap = useMemo(() => {
    const map = new Map();
    if (allInterests) {
      allInterests.forEach(interest => {
        map.set(interest._id, interest);
      });
    }
    return map;
  }, [allInterests]);

  const topicMap = useMemo(() => {
    const map = new Map();
    if (allTopics) {
      allTopics.forEach(topic => {
        map.set(topic._id, topic);
      });
    }
    return map;
  }, [allTopics]);

  // Resolve events with interest and topic data
  const resolvedDayEvents = useMemo(() => {
    return dayEvents.map(event => ({
      ...event,
      resolvedInterest: interestMap.get(event.interestId),
      resolvedTopics: event.topicIds
        .filter((id): id is Id<'topics'> => id !== null)
        .map(topicId => topicMap.get(topicId))
        .filter(Boolean)
    }));
  }, [dayEvents, interestMap, topicMap]);

  // Map main events by their starting hour
  const mainEventsByHour = useMemo(() => {
    const map = new Map<number, Event>();
    mainEvents.forEach(event => {
      const hour = new Date(event.start).getUTCHours();
      map.set(hour, event);
    });
    return map;
  }, [mainEvents]);

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Moderator Calendar</h1>
          <Badge variant="outline" className="text-xs">
            Your Events Only
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateDay('prev')}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="w-4 h-4" />
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={navigateToday}
          >
            Today
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateDay('next')}
          >
            <HugeiconsIcon icon={ArrowRight01Icon} className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Date display */}
      <div className="text-center">
        <h2 className="text-lg font-semibold">
          {currentDate.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            timeZone: 'UTC'
          })}
        </h2>
        {isUTCToday(currentDate) && (
          <Badge variant="secondary" className="mt-2">
            Current Time: {nowUTC.toLocaleTimeString('en-US', { timeZone: 'UTC' })}
          </Badge>
        )}
      </div>

      {/* Main Events (6-hour pulses) */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <HugeiconsIcon icon={Calendar01Icon} className="w-5 h-5" />
          Main Events (6-hour pulses)
        </h3>
        
        <div className="grid gap-4">
          {MAIN_SLOTS.map(slot => {
            const event = mainEventsByHour.get(slot.startHour);
            const isPast = isSlotInPast(slot.startHour, currentDate);
            
            return (
              <div
                key={slot.id}
                className={cn(
                  "border rounded-lg p-4 transition-all",
                  isPast && "opacity-50",
                  event && "border-primary/50 bg-primary/5"
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={Clock01Icon} className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium">{slot.label}</span>
                    {event && (
                      <Badge variant="secondary" className="text-xs">
                        Your Event
                      </Badge>
                    )}
                  </div>
                  
                  {!isPast && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCreateEvent(slot, 'main')}
                      className="text-xs"
                    >
                      <HugeiconsIcon icon={Add01Icon} className="w-3 h-3 mr-1" />
                      Claim Slot
                    </Button>
                  )}
                </div>
                
                {event && (
                  <div className="space-y-2">
                    {(() => {
                      const resolvedEvent = resolvedDayEvents.find(e => e._id === event._id);
                      return (
                        <SessionRow
                          startHour={slot.startHour}
                          startMin={0}
                          endHour={slot.endHour}
                          endMin={0}
                          topic={resolvedEvent?.resolvedTopics?.[0] || null}
                          interest={resolvedEvent?.resolvedInterest || null}
                          canEdit={true}
                          onEdit={() => handleEventClick(event)}
                        />
                      );
                    })()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Modifier Events (2-hour slots) */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <HugeiconsIcon icon={ViewIcon} className="w-5 h-5" />
          Modifier Events (2-hour slots)
        </h3>
        
        <div className="grid gap-4">
          {MODIFIER_SLOTS.map(slot => {
            const event = getActiveModifier(slot.hour, modifierEvents);
            const isPast = isSlotInPast(slot.hour, currentDate);
            
            return (
              <div
                key={slot.id}
                className={cn(
                  "border rounded-lg p-4 transition-all",
                  isPast && "opacity-50",
                  event && "border-primary/50 bg-primary/5"
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={Clock01Icon} className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium">{slot.label}</span>
                    {event && (
                      <Badge variant="secondary" className="text-xs">
                        Your Event
                      </Badge>
                    )}
                  </div>
                  
                  {!isPast && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCreateEvent(slot, 'modifier')}
                      className="text-xs"
                    >
                      <HugeiconsIcon icon={Add01Icon} className="w-3 h-3 mr-1" />
                      Claim Slot
                    </Button>
                  )}
                </div>
                
                {event && (
                  <div className="space-y-2">
                    {(() => {
                      const resolvedEvent = resolvedDayEvents.find(e => e._id === event._id);
                      return (
                        <SessionRow
                          startHour={slot.hour}
                          startMin={0}
                          endHour={slot.endHour}
                          endMin={0}
                          topic={resolvedEvent?.resolvedTopics?.[0] || null}
                          interest={resolvedEvent?.resolvedInterest || null}
                          canEdit={true}
                          onEdit={() => handleEventClick(event)}
                        />
                      );
                    })()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Dialog */}
      {selectedEvent && (
        <EventEditDialog
          event={selectedEvent}
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          onSuccess={() => {
            setIsEditDialogOpen(false);
            setSelectedEvent(null);
          }}
        />
      )}
    </div>
  );
};
