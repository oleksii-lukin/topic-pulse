'use client';

import { useState, useEffect, useRef } from 'react';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { TopicSelector } from './TopicSelector';
import { Doc } from '@/convex/_generated/dataModel';

type Event = {
  _id: Id<'events'>;
  start: number;
  end: number;
  status: string;
  mainTopicId: Id<'topics'>;
  modifierIds: Id<'topics'>[];
};

type Topic = Doc<"topics">;

type EventEditDialogProps = {
  mode: 'create' | 'edit';
  event?: Event;
  initialStart?: number;
  topics: Topic[];
  onClose: () => void;
};

export function EventEditDialog({
  mode,
  event,
  initialStart,
  topics,
  onClose,
}: EventEditDialogProps) {
  const createEvent = useMutation(api.events.createEvent);
  const updateEvent = useMutation(api.events.updateEvent);
  const deleteEvent = useMutation(api.events.deleteEvent);

  const [selectedTopicId, setSelectedTopicId] = useState<Id<'topics'> | ''>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Initialize form state
  useEffect(() => {
    if (mode === 'edit' && event) {
      setSelectedTopicId(event.mainTopicId);
    } else if (mode === 'create') {
      setSelectedTopicId('');
    }
  }, [mode, event]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dialogRef.current && !dialogRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  const handleSubmit = async () => {
    if (!selectedTopicId) return;

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        await createEvent({
          start: initialStart || Date.now(),
          durationHours: 6,
          mainTopicId: selectedTopicId,
          modifierIds: [],
        });
      } else if (event) {
        await updateEvent({
          id: event._id,
          mainTopicId: selectedTopicId,
          modifierIds: [],
          status: event.status,
        });
      }
      onClose();
    } catch (error) {
      console.error('Failed to save event:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!event) return;
    
    setIsDeleting(true);
    try {
      await deleteEvent({ id: event._id });
      onClose();
    } catch (error) {
      console.error('Failed to delete event:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('default', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <AlertDialog open={true} onOpenChange={onClose}>
      <AlertDialogContent ref={dialogRef} className="max-w-[95vw]! max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {mode === 'create' ? 'Select Topic for Time Slot' : 'Change Topic for Time Slot'}
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-4">
          {/* Time Display */}
          <div>
            <Label className="text-sm font-medium text-muted-foreground">
              Time Slot
            </Label>
            <p className="text-sm">
              {formatDateTime(mode === 'create' ? (initialStart || Date.now()) : event?.start || Date.now())}
            </p>
            <p className="text-xs text-muted-foreground">6-hour Pulse event</p>
          </div>

          {/* Topic Selection */}
          <div className="border-t pt-4">
            <TopicSelector
              selectedTopicId={selectedTopicId || undefined}
              onTopicSelect={(topicId) => setSelectedTopicId(topicId as Id<'topics'>)}
              topics={topics}
            />
          </div>
        </div>

        <AlertDialogFooter className="flex gap-2">
          {mode === 'edit' && (
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="mr-auto"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          )}
          
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          
          <Button
            onClick={handleSubmit}
            disabled={!selectedTopicId || isSubmitting}
          >
            {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Event' : 'Update Event'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
