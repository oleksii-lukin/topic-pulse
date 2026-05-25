'use client';

import { memo, useMemo, useState } from 'react';
import { useMutation } from 'convex/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon, Clock01Icon, Edit02Icon } from '@hugeicons/core-free-icons';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { api } from '@/convex/_generated/api';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { isSlotInPast, getActiveModifier } from '@/lib/utc-utils';
import { MAIN_SLOTS, SESSIONS_PER_PULSE, BYPASS_TIME_RESTRICTIONS_FOR_ADMIN } from './constants';
import { SessionRow } from './SessionRow';
import { TopicFormCalendarDialog } from './TopicFormCalendar';
import { FunctionArgs } from 'convex/server';

type Event = Doc<"events">;
type Topic = Doc<"topics">;
type Interest = Doc<"interests">;
type User = Doc<"users">;

interface PulseSubsectionProps {
  slot: typeof MAIN_SLOTS[number];
  event: Event | null;
  allTopics: Topic[];
  interests: Interest[];
  dayEvents: Event[];
  modifierEvents: Event[];
  currentDate: Date;
  currentUser: User | null;
  mode: 'admin' | 'moderator';
  onEditEvent: (event: Event) => void;
  onCreateEvent: (hour: number, role: 'main' | 'modifier', topicId?: Id<'topics'>, slotIndex?: number) => void;
  onAssignTopic: (eventId: Id<'events'>, topicId: Id<'topics'>, index: number) => void;
  allUsers: User[];
}

function PulseSubsectionComponent({
  slot, event, allTopics, interests, dayEvents, modifierEvents,
  currentDate, currentUser, mode, onEditEvent, onCreateEvent, onAssignTopic,
  allUsers,
}: PulseSubsectionProps) {
  const [topicDialogState, setTopicDialogState] = useState<{
    eventId: Id<'events'> | 'new-event';
    slotIndex: number;
    preSelectedIds: Id<'interests'>[];
    slotHour: number;
  } | null>(null);
  const createTopic = useMutation(api.topics.create);

  const handleCreateTopicForEvent = async (formData: FunctionArgs<typeof api.topics.create>) => {
    if (!topicDialogState) return;
    const topicId = await createTopic(formData);
    if (topicDialogState.eventId === 'new-event') {
      await onCreateEvent(topicDialogState.slotHour, 'main', topicId, topicDialogState.slotIndex);
    } else {
      await onAssignTopic(topicDialogState.eventId, topicId, topicDialogState.slotIndex);
    }
    setTopicDialogState(null);
  };

  const mainInterest = interests.find(i => i._id === event?.interestId) ?? null;
  const allDisabled = isSlotInPast(slot.startHour, currentDate) && !(mode === 'admin' && BYPASS_TIME_RESTRICTIONS_FOR_ADMIN);

  const canEdit = useMemo(() => {
    if (!event) return true; // Can create
    if (mode === 'admin') return true;
    return event.ownerId === currentUser?._id;
  }, [event, mode, currentUser]);

  const canClaim = useMemo(() => {
    if (event) return false;
    if (mode === 'admin') return true;
    return true; // Moderators can claim any empty slot
  }, [event, mode]);

  // Build session rows for this 6h pulse
  const sessionRows = useMemo(() => {
    const rows = [];
    for (let i = 0; i < SESSIONS_PER_PULSE; i++) {
      const totalMinutes = slot.startHour * 60 + i * 30; // SESSION_DURATION_MIN = 30
      const startH = Math.floor(totalMinutes / 60);
      const startM = totalMinutes % 60;
      const endTotalMin = totalMinutes + 30; // SESSION_DURATION_MIN = 30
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
        if (!event) return true; // Show all if no event yet (moderator claim flow)
        const matchesMain = t.interestIds.includes(event.interestId);
        if (!modEv) return matchesMain;
        const matchesMod = t.interestIds.includes(modEv.interestId);
        return matchesMain && matchesMod;
      }).filter(t => !event?.topicIds.includes(t._id)).slice(0, 50);

      // Resolve Modifier Topic
      let modifierTopic = null;
      let modifierOwner = null;
      if (modEv) {
        const modStartH = new Date(modEv.start).getUTCHours();
        const modSessionIdx = (startH - modStartH) * 2 + (startM === 30 ? 1 : 0);
        if (modEv.topicIds[modSessionIdx]) {
          modifierTopic = allTopics.find(t => t._id === modEv.topicIds[modSessionIdx]) || null;
        }
        modifierOwner = modEv.ownerId ? (allUsers.find(u => u._id === modEv.ownerId) || null) : null;
      }

      rows.push({
        key: `session-${startH}-${startM}`,
        startH, startM, endH, endM,
        topic: assignedTopic,
        modEv, modInterest,
        suggestedTopics,
        disabled: isSlotInPast(startH, currentDate) && !(mode === 'admin' && BYPASS_TIME_RESTRICTIONS_FOR_ADMIN),
        canEdit: event ? canEdit : true,
        index: i,
        preSelectedIds: event ? [event.interestId, modEv?.interestId].filter(Boolean) as Id<'interests'>[] : (modEv ? [modEv.interestId] : []),
        owner: event?.ownerId ? (allUsers.find(u => u._id === event.ownerId) || null) : null,
        modifierTopic,
        modifierOwner
      });
    }
    return rows;
  }, [slot, event, allTopics, interests, modifierEvents, currentDate, canEdit, allUsers]);

  if (!event && mode === 'admin') {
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
          onClick={() => !allDisabled && canClaim && onCreateEvent(slot.startHour, 'main', undefined, undefined)}
          disabled={allDisabled || !canClaim}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-4 py-6 transition-colors',
            (allDisabled || !canClaim) ? 'opacity-30 cursor-not-allowed' : 'hover:bg-muted/20 cursor-pointer'
          )}
        >
          <HugeiconsIcon icon={Add01Icon} className="size-4 text-muted-foreground/50" />
          <span className="text-xs font-bold text-muted-foreground/50">Schedule a pulse interest</span>
        </button>
      </div>
    );
  }

  const headerLabel = event ? mainInterest?.name : 'Available Slots';
  const headerIcon = event ? (mainInterest?.icon || '📁') : <HugeiconsIcon icon={Add01Icon} className="size-4" />;

  return (
    <div className="border border-border/60 rounded-xl overflow-hidden shadow-sm">
      {/* Pulse header */}
      <div
        className={cn(
          'flex items-center justify-between px-4 py-3 border-b border-border/40 transition-colors',
          canEdit ? 'bg-primary/5 hover:bg-primary/10 cursor-pointer' : 'bg-muted/5 cursor-pointer hover:bg-muted/10'
        )}
        onClick={() => event && onEditEvent(event)}
      >
        <div className="flex items-center gap-3">
          <HugeiconsIcon icon={Clock01Icon} className="size-3.5 text-primary" />
          <span className="text-xs font-black text-muted-foreground uppercase tracking-widest leading-none flex items-center gap-1">
            {slot.label}
            <span className="opacity-30 font-normal italic lowercase h-3 leading-none">UTC</span>
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-base">{headerIcon}</span>
            <span className="text-sm font-black text-foreground uppercase tracking-tight">{headerLabel || 'Unknown'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[8px] font-black uppercase bg-primary/10 text-primary border-primary/20 px-1.5 py-0">
            Main Pulse
          </Badge>

          {event && canEdit && (
            <HugeiconsIcon icon={Edit02Icon} className="size-3.5 opacity-0 group-hover:opacity-100 text-muted-foreground transition-opacity" />
          )}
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
              canEdit={row.canEdit}
              onAssignTopic={(topicId) => {
                if (event) {
                  onAssignTopic(event._id, topicId, row.index);
                } else if (mode === 'moderator') {
                  const stamp = new Date(currentDate);
                  stamp.setUTCHours(slot.startHour, 0, 0, 0);
                  onCreateEvent(slot.startHour, 'main', topicId, row.index);
                }
              }}
              onCreateTopic={() => {
                setTopicDialogState({
                  eventId: event
                    ? (event._id)
                    : ('new-event' as const),
                  slotIndex: row.index,
                  preSelectedIds: row.preSelectedIds,
                  slotHour: slot.startHour,
                });
              }}
              owner={row.owner}
              modifierTopic={row.modifierTopic}
              modifierOwner={row.modifierOwner}
              mode={mode}
            />
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-2 bg-muted/10 border-t border-border/40">
        <span className="text-[10px] font-bold text-muted-foreground">
          {event ? `${event.topicIds.length} topic${event.topicIds.length !== 1 ? 's' : ''} assigned` : 'No topics yet'}
        </span>
        <span className="text-[10px] text-muted-foreground/60">
          {SESSIONS_PER_PULSE} session slots
        </span>
      </div>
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

export const PulseSubsection = memo(PulseSubsectionComponent);
