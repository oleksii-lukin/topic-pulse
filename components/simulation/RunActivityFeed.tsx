'use client';

import { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { HugeiconsIcon } from '@hugeicons/react';
import { ListViewIcon, FilterIcon } from '@hugeicons/core-free-icons';
import { actionBadgeColors, allActionTypes } from './constants';
import { timeAgo } from './utils';

export function RunActivityFeed({
  runId,
  actions,
  botNameMap,
  actionTypeFilter,
  setActionTypeFilter,
  isActive,
}: {
  runId: string;
  actions: any[] | undefined;
  botNameMap: Map<string, string>;
  actionTypeFilter: string;
  setActionTypeFilter: (v: string) => void;
  isActive: boolean;
}) {
  const filtered = useMemo(() => {
    if (!actions) return [];
    if (actionTypeFilter === 'all') return actions;
    return actions.filter((a) => a.actionType === actionTypeFilter);
  }, [actions, actionTypeFilter]);

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <HugeiconsIcon icon={ListViewIcon} className="size-5 text-muted-foreground" />
          <h3 className="text-lg font-black uppercase tracking-tight">
            Run Activity
          </h3>
          {isActive && (
            <span className="size-2 rounded-full bg-green-500 animate-pulse" />
          )}
          <span className="text-xs text-muted-foreground font-mono">
            #{runId.slice(0, 8)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <HugeiconsIcon
              icon={FilterIcon}
              className="size-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <select
              className="h-8 text-xs pl-7 pr-2 rounded-md border border-input bg-background"
              value={actionTypeFilter}
              onChange={(e) => setActionTypeFilter(e.target.value)}
            >
              <option value="all">All Actions</option>
              {allActionTypes.map((t) => (
                <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {actions === undefined ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
          <p className="text-sm text-muted-foreground">
            {actionTypeFilter !== 'all'
              ? `No "${actionTypeFilter}" actions recorded`
              : 'No activity recorded for this run'}
          </p>
        </div>
      ) : (
        <div className="max-h-[400px] overflow-y-auto space-y-1">
          {filtered.map((action: any) => {
            const actionColor = actionBadgeColors[action.actionType] || 'bg-muted text-muted-foreground';
            const botName = action.botId ? (botNameMap.get(action.botId) || action.botId.slice(0, 8)) : null;
            return (
              <div
                key={action._id}
                className="flex items-center gap-3 py-1.5 px-2 rounded-md hover:bg-muted/50 text-xs"
              >
                <span className="text-muted-foreground font-mono shrink-0 w-14 text-right">
                  {timeAgo(action.timestamp)}
                </span>
                {botName ? (
                  <span className="font-medium shrink-0 w-24 truncate" title={botName}>
                    {botName}
                  </span>
                ) : (
                  <span className="shrink-0 w-24 text-muted-foreground">—</span>
                )}
                <Badge className={`text-[10px] font-bold ${actionColor}`}>
                  {action.actionType.replace(/_/g, ' ')}
                </Badge>
                <span className="text-muted-foreground truncate flex-1">
                  {action.details || ''}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {actions && actions.length > 0 && (
        <p className="text-[10px] text-muted-foreground text-right mt-2">
          {actions.length} total events
        </p>
      )}
    </Card>
  );
}
