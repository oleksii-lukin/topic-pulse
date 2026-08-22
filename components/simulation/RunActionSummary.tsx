'use client';

import { Badge } from '@/components/ui/badge';
import { actionTypeLabels } from './constants';

export function RunActionSummary({ stats, className }: { stats: any; className?: string }) {
  if (!stats || stats.totalActions === 0) return null;

  const breakdown = stats.actionBreakdown || {};
  const prioritizedTypes = ['enroll', 'queue_join', 'queue_matched', 'session_created', 'event_registration', 'tick', 'error'];

  return (
    <div className={`flex flex-wrap gap-2 ${className || ''}`}>
      {prioritizedTypes.map((type) => {
        const count = breakdown[type] || 0;
        if (count === 0) return null;
        const meta = actionTypeLabels[type];
        if (!meta) return null;
        return (
          <Badge key={type} className={`text-[10px] font-bold ${meta.color}`}>
            {meta.label}: {count}
          </Badge>
        );
      })}
    </div>
  );
}
