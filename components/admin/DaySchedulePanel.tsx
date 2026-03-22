'use client';

import { useState, useCallback } from 'react';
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
} from '@hugeicons/core-free-icons';
import { EventEditDialog } from './EventEditDialog';
import { Id } from '@/convex/_generated/dataModel';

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

type Event = {
  _id: Id<'events'>;
  start: number;
  end: number;
  status: string;
  mainTopicId: Id<'topics'>;
  modifierIds: Id<'topics'>[];
};

type Topic = { _id: Id<'topics'>; name: string };

interface EventSlotProps {
  event: Event | null;
  topics: Topic[];
  time: string;
  isMainSlot: boolean;
  onEdit: (event: Event) => void;
  onCreate: (timestamp: number) => void;
}

function EventSlot({ event, topics, time, isMainSlot, onEdit, onCreate }: EventSlotProps) {
  const topicName = (id: Id<'topics'>) =>
    topics?.find(t => t._id === id)?.name ?? '…';

  if (event) {
    return (
      <div className={`group relative bg-card border ${isMainSlot ? 'border-primary/30 shadow-lg shadow-primary/5' : 'border-border'} p-4 rounded-lg hover:shadow-xl transition-all cursor-pointer`}
           onClick={() => onEdit(event)}>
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
            <span className={`text-xs px-2 py-1 rounded font-medium ${
              event.status === 'upcoming' ? 'bg-blue-100 text-blue-700' :
              event.status === 'active' ? 'bg-green-100 text-green-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {event.status}
            </span>
            <button className="opacity-0 group-hover:opacity-100 p-1 hover:text-primary transition-all">
              <HugeiconsIcon icon={Edit02Icon} className="size-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-muted/30 border-2 border-dashed border-border/50 p-4 rounded-lg hover:border-primary/30 hover:bg-muted/50 transition-all cursor-pointer"
         onClick={() => onCreate(Date.now())}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HugeiconsIcon icon={Clock01Icon} className="size-4 text-muted-foreground/60" />
          <span className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider">{time}</span>
          {isMainSlot && (
            <span className="px-2 py-0.5 bg-muted/50 text-muted-foreground text-[8px] font-bold uppercase rounded">
              Main Pulse
            </span>
          )}
        </div>
        <button className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground/60 hover:text-primary transition-all">
          <HugeiconsIcon icon={Add01Icon} className="size-4" />
        </button>
      </div>
    </div>
  );
}

export function DaySchedulePanel() {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);
  const [dialogState, setDialogState] = useState<
    { mode: 'create'; start: number } | { mode: 'edit'; event: Event } | null
  >(null);
  const [generating, setGenerating] = useState(false);
  const [genResult, setGenResult] = useState<string | null>(null);

  // Fetch events for current day
  const startOfDay = new Date(currentDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(currentDate);
  endOfDay.setHours(23, 59, 59, 999);

  const events = useQuery(api.events.listUpcoming, { days: 1 }) as Event[] | undefined;
  const topics = useQuery(api.topics.list, {}) as Topic[] | undefined;

  // Filter events for current day
  const dayEvents = events?.filter(event => {
    const eventDate = new Date(event.start);
    return eventDate >= startOfDay && eventDate <= endOfDay;
  }) || [];

  // Create lookup maps
  const eventMap = new Map<number, Event>();
  dayEvents.forEach(event => {
    eventMap.set(event.start, event);
  });

  const getEventForSlot = (hour: number): Event | null => {
    const timestamp = new Date(currentDate);
    timestamp.setHours(hour, 0, 0, 0);
    return eventMap.get(timestamp.getTime()) || null;
  };

  const handleGenerate = useCallback(async () => {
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
  }, [currentDate]);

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
            disabled={generating}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            <HugeiconsIcon icon={SparklesIcon} className="size-4" />
            {generating ? 'Generating…' : 'Fill Day'}
          </button>
        </div>
      </div>

      {/* Date Navigation */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigateDay('prev')}
          className="p-2 hover:bg-muted transition-colors border border-border rounded-lg"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
        </button>
        <div className="flex-1 text-center">
          <h2 className="text-xl font-bold text-foreground">{formatDateString(currentDate)}</h2>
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
              onEdit={(event) => setDialogState({ mode: 'edit', event })}
              onCreate={() => {
                const timestamp = new Date(currentDate);
                timestamp.setHours(slot.hour, 0, 0, 0);
                setDialogState({ mode: 'create', start: timestamp.getTime() });
              }}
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
              onEdit={(event) => setDialogState({ mode: 'edit', event })}
              onCreate={() => {
                const timestamp = new Date(currentDate);
                timestamp.setHours(slot.hour, 0, 0, 0);
                setDialogState({ mode: 'create', start: timestamp.getTime() });
              }}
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
