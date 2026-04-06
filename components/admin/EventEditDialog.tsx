'use client';

import { useState, useEffect, useMemo } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id, Doc } from '@/convex/_generated/dataModel';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Event = Doc<"events">;

type EventEditDialogProps = {
  mode: 'create' | 'edit';
  event?: Event;
  initialStart?: number;
  fixedRole?: 'main' | 'modifier';
  onClose: () => void;
};

export function EventEditDialog({
  mode,
  event,
  initialStart,
  fixedRole,
  onClose,
}: EventEditDialogProps) {
  const createEvent = useMutation(api.events.createEvent);
  const updateEvent = useMutation(api.events.updateEvent);
  const deleteEvent = useMutation(api.events.deleteEvent);

  const interests = useQuery(api.interests.list) || [];
  const allTopics = useQuery(api.topics.list, {}) || [];

  const [selectedInterestId, setSelectedInterestId] = useState<Id<'interests'> | ''>('');
  const [selectedTopicIds, setSelectedTopicIds] = useState<Id<'topics'>[]>([]);
  const [role, setRole] = useState<'main' | 'modifier'>('main');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filter topics based on selected interest
  const interestTopics = useMemo(() => {
    if (!selectedInterestId) return [];
    return allTopics.filter(t => t.interestIds.includes(selectedInterestId as Id<'interests'>));
  }, [selectedInterestId, allTopics]);

  // Initialize form state
  useEffect(() => {
    if (mode === 'edit' && event) {
      setSelectedInterestId(event.interestId);
      setSelectedTopicIds(event.topicIds.filter((id): id is Id<'topics'> => id !== null));
      setRole(event.role);
    } else if (mode === 'create') {
      setSelectedInterestId('');
      setSelectedTopicIds([]);
      setRole(fixedRole || 'main');
    }
  }, [mode, event, fixedRole]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = async () => {
    if (!selectedInterestId) return;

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
    setSelectedTopicIds(prev =>
      prev.includes(topicId)
        ? prev.filter(id => id !== topicId)
        : [...prev, topicId]
    );
  };

  return (
    <AlertDialog open={true} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {mode === 'create' ? 'Schedule New Pulse Slot' : 'Edit Pulse Slot'}
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-6 pt-4">
          {/* Time & Role */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs font-black uppercase text-muted-foreground">Start Time</Label>
              <p className="text-sm font-bold">
                {new Date(mode === 'create' ? (initialStart || Date.now()) : event?.start || Date.now()).toLocaleString()}
              </p>
            </div>
            {!fixedRole && (
              <div className="space-y-1">
                <Label className="text-xs font-black uppercase text-muted-foreground">Pulse Role</Label>
                <Select value={role} onValueChange={(val) => setRole(val as "main" | "modifier")}>
                  <SelectTrigger className="h-8 font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="main">Main (6h)</SelectItem>
                    <SelectItem value="modifier">Modifier (2h)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Interest Selection */}
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase text-muted-foreground">Target Interest (Interests Tier)</Label>
            <Select
              value={selectedInterestId}
              onValueChange={(val) => {
                setSelectedInterestId(val as Id<'interests'>);
                setSelectedTopicIds([]); // Reset topics when interest changes
              }}
            >
              <SelectTrigger className="font-bold">
                <SelectValue placeholder="Select interest..." />
              </SelectTrigger>
              <SelectContent>
                {interests.map((i) => (
                  <SelectItem key={i._id} value={i._id}>{i.icon} {i.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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
                    }`}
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

        <AlertDialogFooter className="flex gap-2 pt-6">
          {mode === 'edit' && (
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

          <Button variant="ghost" onClick={onClose}>Cancel</Button>

          <Button
            onClick={handleSubmit}
            disabled={!selectedInterestId || isSubmitting}
            className="font-black"
          >
            {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Slot' : 'Update Slot'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
