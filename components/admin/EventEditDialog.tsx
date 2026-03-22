'use client';

import { useState, useEffect } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';

type Event = {
  _id: Id<'events'>;
  start: number;
  end: number;
  status: string;
  mainTopicId: Id<'topics'>;
  modifierIds: Id<'topics'>[];
};

type Topic = { _id: Id<'topics'>; name: string };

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

  const [mainTopicId, setMainTopicId] = useState<Id<'topics'> | ''>('');
  const [modifierIds, setModifierIds] = useState<Id<'topics'>[]>([]);
  const [status, setStatus] = useState<string>('upcoming');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Initialize form state
  useEffect(() => {
    if (mode === 'edit' && event) {
      setMainTopicId(event.mainTopicId);
      setModifierIds(event.modifierIds);
      setStatus(event.status);
    } else if (mode === 'create') {
      setMainTopicId('');
      setModifierIds([]);
      setStatus('upcoming');
    }
  }, [mode, event]);

  const handleSubmit = async () => {
    if (!mainTopicId) return;

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        await createEvent({
          start: initialStart || Date.now(),
          durationHours: 6,
          mainTopicId,
          modifierIds,
        });
      } else if (event) {
        await updateEvent({
          id: event._id,
          mainTopicId,
          modifierIds,
          status,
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

  const addModifier = (topicId: Id<'topics'>) => {
    if (!modifierIds.includes(topicId) && modifierIds.length < 3) {
      setModifierIds([...modifierIds, topicId]);
    }
  };

  const removeModifier = (topicId: Id<'topics'>) => {
    setModifierIds(modifierIds.filter(id => id !== topicId));
  };

  const availableModifiers = topics.filter(
    topic => topic._id !== mainTopicId && !modifierIds.includes(topic._id)
  );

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
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {mode === 'create' ? 'Create Pulse Event' : 'Edit Pulse Event'}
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

          {/* Main Topic */}
          <div>
            <Label htmlFor="main-topic">Main Topic</Label>
            <Select value={mainTopicId} onValueChange={(value) => setMainTopicId(value as Id<'topics'>)}>
              <SelectTrigger>
                <SelectValue placeholder="Select main topic" />
              </SelectTrigger>
              <SelectContent>
                {topics.map((topic) => (
                  <SelectItem key={topic._id} value={topic._id}>
                    {topic.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Modifier Topics */}
          <div>
            <Label>Modifier Topics (Optional)</Label>
            <div className="space-y-2">
              {modifierIds.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {modifierIds.map((id) => {
                    const topic = topics.find(t => t._id === id);
                    return (
                      <Badge key={id} variant="secondary" className="flex items-center gap-1">
                        {topic?.name}
                        <button
                          onClick={() => removeModifier(id)}
                          className="ml-1 hover:text-destructive"
                        >
                          <HugeiconsIcon icon={Cancel01Icon} className="size-3" />
                        </button>
                      </Badge>
                    );
                  })}
                </div>
              )}
              
              {modifierIds.length < 3 && availableModifiers.length > 0 && (
                <Select onValueChange={(value) => addModifier(value as Id<'topics'>)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Add modifier topic" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableModifiers.map((topic) => (
                      <SelectItem key={topic._id} value={topic._id}>
                        {topic.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {modifierIds.length}/3 modifier topics
            </p>
          </div>

          {/* Status (edit mode only) */}
          {mode === 'edit' && (
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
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
            disabled={!mainTopicId || isSubmitting}
          >
            {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create' : 'Save'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
