'use client';

import { useState, useEffect, useMemo } from 'react';

const EMPTY_EVENTS: Doc<"events">[] = [];
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id, Doc } from '@/convex/_generated/dataModel';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { HierarchicalInterestSelector } from './HierarchicalInterestSelector';

type Event = Doc<"events">;

type EventEditDialogProps = {
  mode: 'create' | 'edit';
  event?: Event;
  initialStart?: number;
  initialRole?: 'main' | 'modifier';
  dayEvents?: Event[];
  readOnly?: boolean;
  onClose: () => void;
};

export function EventEditDialog({
  mode,
  event,
  initialStart,
  initialRole,
  dayEvents = EMPTY_EVENTS,
  readOnly = false,
  onClose,
}: EventEditDialogProps) {
  const createEvent = useMutation(api.events.createEvent);
  const updateEvent = useMutation(api.events.updateEvent);
  const deleteEvent = useMutation(api.events.deleteEvent);

  const allTopics = useQuery(api.topics.list, {});
  const memoizedTopics = useMemo(() => allTopics || [], [allTopics]);

  const [selectedInterestId, setSelectedInterestId] = useState<Id<'interests'> | ''>('');
  const [selectedTopicIds, setSelectedTopicIds] = useState<Id<'topics'>[]>([]);
  const [role, setRole] = useState<'main' | 'modifier'>('main');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filter topics based on selected interest
  const interestTopics = useMemo(() => {
    if (!selectedInterestId) return [];
    return memoizedTopics.filter(t => t.interestIds.includes(selectedInterestId as Id<'interests'>));
  }, [selectedInterestId, memoizedTopics]);

  // Initialize form state
  useEffect(() => {
    if (mode === 'edit' && event) {
      setSelectedInterestId(event.interestId);
      setSelectedTopicIds(event.topicIds.filter((id): id is Id<'topics'> => id !== null));
      setRole(event.role);
    } else if (mode === 'create') {
      setSelectedInterestId('');
      setSelectedTopicIds([]);
      setRole(initialRole || 'main');
    }
  }, [mode, event, initialRole]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = async () => {
    if (!selectedInterestId || readOnly) return;

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        const start = initialStart || Date.now();
        // Duration: 6h for main, 2h for modifier
        const durationHours = role === 'main' ? 6 : 2;

        await createEvent({
          start,
          end: start + (durationHours * 60 * 60 * 1000),
          interestId: selectedInterestId as Id<'interests'>,
          topicIds: selectedTopicIds,
          role,
        });
      } else if (event) {
        await updateEvent({
          id: event._id,
          interestId: selectedInterestId as Id<'interests'>,
          topicIds: selectedTopicIds,
          status: event.status,
          role,
        });
      }
      onClose();
    } catch (error) {
      console.error('Failed to save event:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleTopic = (topicId: Id<'topics'>) => {
    if (readOnly) return;
    setSelectedTopicIds(prev =>
      prev.includes(topicId)
        ? prev.filter(id => id !== topicId)
        : [...prev, topicId]
    );
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Schedule New Pulse Slot' : (readOnly ? 'View Pulse Slot' : 'Edit Pulse Slot')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Time */}
          <div className="space-y-1">
            <Label className="text-xs font-black uppercase text-muted-foreground">Start Time</Label>
            <p className="text-sm font-bold">
              {new Date(mode === 'create' ? (initialStart || Date.now()) : event?.start || Date.now()).toLocaleString('en-US', { timeZone: 'UTC' })}
            </p>
          </div>

          {/* Interest Selection */}
          <HierarchicalInterestSelector
            selectedInterestId={selectedInterestId}
            onInterestChange={(interestId) => {
              setSelectedInterestId(interestId);
              setSelectedTopicIds([]); // Reset topics when interest changes
            }}
            role={role}
            dayEvents={dayEvents}
            disabled={isSubmitting || isDeleting || readOnly}
          />

          {/* Topic Planning */}
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase text-muted-foreground">Pre-planned Topics (Topics Tier)</Label>
            <div className="flex flex-wrap gap-2 p-3 border rounded-lg bg-muted/20">
              {interestTopics.map((topic) => (
                <button
                  key={topic._id}
                  type="button"
                  onClick={() => toggleTopic(topic._id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${selectedTopicIds.includes(topic._id)
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                    } ${readOnly ? 'cursor-default' : ''}`}
                >
                  {topic.icon} {topic.name}
                </button>
              ))}
              {interestTopics.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  {selectedInterestId ? "No topics found for this interest." : "Select an interest first."}
                </p>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2 pt-6">
          {mode === 'edit' && !readOnly && (
            <Button
              variant="destructive"
              onClick={async () => {
                if (confirm("Delete this event?")) {
                  setIsDeleting(true);
                  await deleteEvent({ id: event!._id });
                  onClose();
                }
              }}
              disabled={isDeleting}
              className="mr-auto"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          )}

          <Button variant="ghost" onClick={onClose}>{readOnly ? 'Close' : 'Cancel'}</Button>

          {!readOnly && (
            <Button
              onClick={handleSubmit}
              disabled={!selectedInterestId || isSubmitting}
              className="font-black"
            >
              {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Slot' : 'Update Slot'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
