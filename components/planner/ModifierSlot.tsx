'use client';

import { useMemo } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

type Event = Doc<"events">;
type Topic = Doc<"topics">;
type Interest = Doc<"interests">;

interface ModifierSlotProps {
  slot: {
    id: string;
    label: string;
    hour: number;
    endHour: number;
  };
  event: Event | null;
  interests: Interest[];
  topics: Topic[];
  isDisabled: boolean;
  mode: 'admin' | 'moderator';
  onEdit: (event: Event) => void;
  onCreate: (hour: number, role: 'main' | 'modifier', topicId?: Id<'topics'>, slotIndex?: number) => void;
  isHighlighted?: boolean;
}

export function ModifierSlot({ 
  slot, event, interests, topics, isDisabled, mode, onEdit, onCreate, isHighlighted 
}: ModifierSlotProps) {
  const interest = interests.find(i => i._id === event?.interestId);
  const plannedTopics = topics.filter(t => event?.topicIds.includes(t._id));

  const canClaim = useMemo(() => {
    if (event) return false;
    if (mode === 'admin') return true;
    return true;
  }, [event, mode]);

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
        (isDisabled || !canClaim) ? 'opacity-20 cursor-not-allowed' : 'hover:border-amber-300 hover:bg-amber-50/30 dark:hover:bg-amber-950/10 cursor-pointer'
      )}
      onClick={() => !isDisabled && canClaim && onCreate(slot.hour, 'modifier', undefined, undefined)}
    >
      {isHighlighted && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400/40 rounded-r" />
      )}
      <span className="text-[10px] font-mono font-bold text-muted-foreground/40 w-10 shrink-0">{slot.label}</span>
      <span className="text-[10px] text-muted-foreground/30 italic flex-1">
        {mode === 'moderator' ? 'Empty' : 'Empty'}
      </span>
      {!isDisabled && canClaim && (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            if (mode === 'moderator') {
              onCreate(slot.hour, 'modifier', undefined, undefined);
            }
          }}
          className="text-[10px] font-bold text-primary hover:text-primary/80 h-auto p-1 flex items-center gap-1"
        >
          <HugeiconsIcon icon={Add01Icon} className="size-3" />
          {mode === 'moderator' ? 'Claim slot' : ''}
        </Button>
      )}
    </div>
  );
}
