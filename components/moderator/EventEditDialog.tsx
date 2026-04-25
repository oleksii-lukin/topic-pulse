'use client';

import { useState, useEffect, useMemo } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Event = Doc<"events">;

type EventEditDialogProps = {
  event: Event;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
};

export function EventEditDialog({
  event,
  open,
  onOpenChange,
  onSuccess,
}: EventEditDialogProps) {
  const createEvent = useMutation(api.events.createEvent);
  const updateEvent = useMutation(api.events.updateEvent);
  const deleteEvent = useMutation(api.events.deleteEvent);

  const allInterests = useQuery(api.interests.list);
  const allTopics = useQuery(api.topics.list, {});
  
  const memoizedInterests = useMemo(() => allInterests || [], [allInterests]);
  const memoizedTopics = useMemo(() => allTopics || [], [allTopics]);

  const [selectedInterestId, setSelectedInterestId] = useState<Id<'interests'> | ''>('');
  const [selectedTopicIds, setSelectedTopicIds] = useState<Id<'topics'>[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isNewEvent = !event._id || event._id === '';

  // Initialize form when event changes
  useEffect(() => {
    if (event) {
      setSelectedInterestId(event.interestId || '');
      setSelectedTopicIds(event.topicIds.filter((id): id is Id<'topics'> => id !== null) || []);
    }
  }, [event]);

  // Filter topics by selected interest
  const availableTopics = useMemo(() => {
    if (!selectedInterestId) return memoizedTopics;
    return memoizedTopics.filter(topic => topic.interestIds.includes(selectedInterestId as Id<'interests'>));
  }, [selectedInterestId, memoizedTopics]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInterestId) return;

    setIsSubmitting(true);
    try {
      if (isNewEvent) {
        // Create new event
        await createEvent({
          interestId: selectedInterestId as Id<'interests'>,
          topicIds: selectedTopicIds,
          role: event.role,
          start: event.start,
          end: event.end,
          revealTime: event.role === 'modifier' ? event.start + (15 * 60 * 1000) : event.start,
        });
      } else {
        // Update existing event
        await updateEvent({
          id: event._id,
          interestId: selectedInterestId as Id<'interests'>,
          topicIds: selectedTopicIds,
          role: event.role,
          start: event.start,
          end: event.end,
          status: event.status,
          revealed: event.revealed,
        });
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save event:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!isNewEvent && confirm('Are you sure you want to delete this event?')) {
      setIsSubmitting(true);
      try {
        await deleteEvent({ id: event._id });
        onSuccess();
      } catch (error) {
        console.error('Failed to delete event:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      timeZone: 'UTC',
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isNewEvent ? 'Create Event' : 'Edit Event'} - {event.role === 'main' ? 'Main' : 'Modifier'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Event Time Info */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <Label className="text-sm font-medium">Start Time</Label>
              <p className="text-sm text-muted-foreground">
                {formatDateTime(event.start)}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium">End Time</Label>
              <p className="text-sm text-muted-foreground">
                {formatDateTime(event.end)}
              </p>
            </div>
          </div>

          {/* Interest Selection */}
          <div className="space-y-2">
            <Label htmlFor="interest">Interest *</Label>
            <Select
              value={selectedInterestId}
              onValueChange={(value) => setSelectedInterestId(value as Id<'interests'> | '')}
              disabled={isSubmitting}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an interest" />
              </SelectTrigger>
              <SelectContent>
                {memoizedInterests.map((interest) => (
                  <SelectItem key={interest._id} value={interest._id}>
                    {interest.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Topic Selection */}
          <div className="space-y-2">
            <Label>Topics (Optional)</Label>
            <div className="text-sm text-muted-foreground mb-2">
              Select topics that will be available for this event
            </div>
            
            <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
              {availableTopics.map((topic) => (
                <div key={topic._id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={topic._id}
                    checked={selectedTopicIds.includes(topic._id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTopicIds([...selectedTopicIds, topic._id]);
                      } else {
                        setSelectedTopicIds(selectedTopicIds.filter(id => id !== topic._id));
                      }
                    }}
                    disabled={isSubmitting}
                    className="rounded"
                  />
                  <Label htmlFor={topic._id} className="text-sm cursor-pointer">
                    {topic.name}
                  </Label>
                </div>
              ))}
            </div>
            
            {availableTopics.length === 0 && selectedInterestId && (
              <p className="text-sm text-muted-foreground">No topics available for this interest</p>
            )}
          </div>

          {/* Event Status */}
          {!isNewEvent && (
            <div className="space-y-2">
              <Label>Event Status</Label>
              <div className="p-3 bg-muted/50 rounded">
                <Badge variant={event.status === 'active' ? 'default' : 'secondary'}>
                  {event.status}
                </Badge>
              </div>
            </div>
          )}

          <DialogFooter className="flex justify-between">
            <div>
              {!isNewEvent && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isSubmitting}
                >
                  Delete Event
                </Button>
              )}
            </div>
            
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              
              <Button
                type="submit"
                disabled={isSubmitting || !selectedInterestId}
              >
                {isSubmitting ? 'Saving...' : isNewEvent ? 'Create Event' : 'Update Event'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
