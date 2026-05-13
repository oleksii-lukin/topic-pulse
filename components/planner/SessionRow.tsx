'use client';

import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon, ViewIcon } from '@hugeicons/core-free-icons';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { pad } from '@/lib/utc-utils';

type Event = Doc<"events">;
type Topic = Doc<"topics">;
type Interest = Doc<"interests">;
type User = Doc<"users">;

interface SessionRowProps {
  startHour: number;
  startMin: number;
  endHour: number;
  endMin: number;
  topic: Topic | null;
  mainInterest: Interest | null;
  modifierEvent: Event | null;
  modifierInterest: Interest | null;
  suggestedTopics: Topic[];
  isDisabled: boolean;
  canEdit: boolean;
  onAssignTopic: (topicId: Id<'topics'>) => void;
  onCreateTopic: () => void;
  owner: User | null;
  modifierTopic: Topic | null;
  modifierOwner: User | null;
  mode: 'admin' | 'moderator';
}

export function SessionRow({
  startHour, startMin, endHour, endMin,
  topic, mainInterest, modifierEvent, modifierInterest,
  suggestedTopics, isDisabled, canEdit, onAssignTopic, onCreateTopic,
  owner, modifierTopic, modifierOwner,
  mode,
}: SessionRowProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const timeLabel = `${pad(startHour)}:${String(startMin).padStart(2, '0')} – ${pad(endHour)}:${String(endMin).padStart(2, '0')}`;

  return (
    <div className={cn(
      'group flex items-center gap-3 px-3 py-2 border-b border-border/40 transition-colors',
      isDisabled ? 'opacity-70 bg-muted/5' : 'hover:bg-muted/30',
    )}>
      {/* Time */}
      <span className="text-[10px] font-mono font-bold text-muted-foreground w-32 shrink-0 tracking-tight">
        {timeLabel} <span className="opacity-40 ml-1 font-normal italic">UTC</span>
      </span>

      {/* Modifier badge */}
      <div className={cn("w-28 shrink-0 transition-all", isDisabled && "grayscale-[0.5] opacity-80")}>
        {modifierInterest ? (
          <div className="flex flex-col gap-1.5">
            <Badge variant="outline" className="text-[10px] font-bold gap-1 px-2 py-0 bg-background border-border/60 shrink-0 uppercase tracking-tighter self-start">
              {modifierInterest.icon} {modifierInterest.name}
            </Badge>
            {modifierOwner && !modifierTopic && (
              <Badge variant="outline" className="text-[8px] font-bold gap-1 px-1.5 py-0 bg-background border-border/60 shrink-0 self-start">
                {modifierOwner.avatarUrl ? (
                  <img src={modifierOwner.avatarUrl} alt="" className="size-3 rounded-full object-cover" />
                ) : (
                  <div className="size-3 rounded-full bg-primary/20 flex items-center justify-center text-[6px]">{modifierOwner.name?.charAt(0)}</div>
                )}
                <span className="opacity-70">{modifierOwner.name?.split(' ')[0]}</span>
              </Badge>
            )}
            {!modifierTopic && mode === 'moderator' && !isDisabled && (
              <button
                onClick={onCreateTopic}
                className="text-[9px] font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
              >
                <HugeiconsIcon icon={Add01Icon} className="size-2.5" />
                Claim Topic
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col">
            <span className="text-[9px] text-muted-foreground/40 italic">no modifier</span>
            {!isDisabled && mode === 'moderator' && (
              <button
                onClick={onCreateTopic}
                className="text-[9px] font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
              >
                <HugeiconsIcon icon={Add01Icon} className="size-2.5" />
                Claim Topic
              </button>
            )}
          </div>
        )}
      </div>

      {/* Topic */}
      <div className={cn("flex-1 min-w-0 transition-all", isDisabled && "grayscale-[0.5] opacity-80")}>
        {topic ? (
          <div className="flex items-center gap-2">
            <span className={cn(
              "text-sm font-semibold truncate",
              isDisabled ? "text-foreground/70" : "text-foreground"
            )}>
              {topic.icon} {topic.name}
            </span>
            {topic.difficulty && (
              <Badge variant="secondary" className="text-[8px] px-1 py-0 shrink-0 opacity-80">{topic.difficulty}</Badge>
            )}
            {owner && (
              <Badge variant="outline" className="text-[8px] font-bold gap-1 px-1.5 py-0 bg-background border-border/60 shrink-0">
                {owner.avatarUrl ? (
                  <img src={owner.avatarUrl} alt={owner.name || ''} className="size-3 rounded-full object-cover" />
                ) : (
                  <div className="size-3 rounded-full bg-primary/20 flex items-center justify-center text-[6px]">{owner.name?.charAt(0)}</div>
                )}
                <span className="opacity-70">{owner.name || 'Moderator'}</span>
              </Badge>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground/50 italic">Unassigned</span>
            {owner && (
              <Badge variant="outline" className="text-[8px] font-bold gap-1 px-1.5 py-0 bg-background border-border/60 shrink-0">
                {owner.avatarUrl ? (
                  <img src={owner.avatarUrl} alt={owner.name || ''} className="size-3 rounded-full object-cover" />
                ) : (
                  <div className="size-3 rounded-full bg-primary/20 flex items-center justify-center text-[6px]">{owner.name?.charAt(0)}</div>
                )}
                <span className="opacity-70 text-[7px] uppercase tracking-tighter">{owner.name?.split(' ')[0]}</span>
              </Badge>
            )}
            {!isDisabled && (mode === 'moderator' || canEdit) && (
              <button
                onClick={onCreateTopic}
                className="text-[10px] font-bold text-muted-foreground/60 hover:text-primary transition-colors flex items-center gap-1"
              >
                <HugeiconsIcon icon={Add01Icon} className="size-3" />
                {mode === 'moderator' ? 'Claim Topic' : 'Create Topic'}
              </button>
            )}
            {!isDisabled && suggestedTopics.length > 0 && canEdit && (
              <button
                onClick={() => setShowSuggestions(!showSuggestions)}
                className="text-[10px] font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
              >
                <HugeiconsIcon icon={ViewIcon} className="size-3" />
                {suggestedTopics.length} suggestions
              </button>
            )}
          </div>
        )}

        {/* Modifier Topic */}
        {modifierTopic && (
          <div className="mt-2 flex items-center gap-2 pl-4 border-l-2 border-amber-200 dark:border-amber-900">
            <Badge variant="outline" className="text-[7px] font-black uppercase px-1 py-0 border-amber-200 text-amber-600 bg-amber-50 dark:bg-amber-950/20">Mod</Badge>
            <span className="text-sm font-semibold text-foreground/80 truncate">
              {modifierTopic.icon} {modifierTopic.name}
            </span>
            {modifierOwner && (
              <Badge variant="outline" className="text-[8px] font-bold gap-1 px-1.5 py-0 bg-background border-border/60 shrink-0">
                {modifierOwner.avatarUrl ? (
                  <img src={modifierOwner.avatarUrl} alt={modifierOwner.name || ''} className="size-3 rounded-full object-cover" />
                ) : (
                  <div className="size-3 rounded-full bg-primary/20 flex items-center justify-center text-[6px]">{modifierOwner.name?.charAt(0)}</div>
                )}
                <span className="opacity-70">{modifierOwner.name}</span>
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Intersection indicator */}
      {mainInterest && modifierInterest && (
        <div className="shrink-0">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" title="Interest intersection active" />
        </div>
      )}

      {/* Suggestion dropdown */}
      {showSuggestions && suggestedTopics.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 mx-3 bg-background border border-border rounded-lg shadow-xl p-2 space-y-1 max-h-40 overflow-y-auto">
          {suggestedTopics.map(t => (
            <button
              key={t._id}
              onClick={() => { onAssignTopic(t._id); setShowSuggestions(false); }}
              className="w-full flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-foreground rounded-md hover:bg-muted transition-colors text-left"
            >
              <span>{t.icon}</span>
              <span className="truncate">{t.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
