'use client';

import { Badge } from '@/components/ui/badge';

interface EventConflictWarningProps {
  conflictingEvents: string[];
  onResolve?: () => void;
}

export function EventConflictWarning({
  conflictingEvents,
  onResolve,
}: EventConflictWarningProps) {
  if (conflictingEvents.length === 0) {
    return null;
  }

  return (
    <div className="mb-4 p-3 border border-orange-200 bg-orange-50 rounded-lg">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Badge variant="destructive" className="text-xs">
            ⚠️ Conflict
          </Badge>
          <p className="font-medium text-sm">Event Conflict Detected</p>
        </div>
        <p className="text-sm text-muted-foreground">
          This time slot conflicts with your existing events:
        </p>
        <ul className="text-sm list-disc list-inside text-muted-foreground">
          {conflictingEvents.map((event, index) => (
            <li key={index}>{event}</li>
          ))}
        </ul>
        {onResolve && (
          <button
            onClick={onResolve}
            className="text-sm underline hover:no-underline text-orange-600 mt-2"
          >
            View conflicting events
          </button>
        )}
      </div>
    </div>
  );
}
