'use client';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { HugeiconsIcon } from '@hugeicons/react';
import { Activity01Icon } from '@hugeicons/core-free-icons';
import { formatCronTime } from './utils';

const statusColorMap: Record<string, string> = {
  success: 'text-green-500 border-green-500/30 bg-green-500/5',
  failed: 'text-red-500 border-red-500/30 bg-red-500/5',
};

const cronLabels: Record<string, { label: string; schedule: string }> = {
  'bot-orchestrator': { label: 'Bot Orchestrator', schedule: 'Every 5 min' },
  'match-users': { label: 'Queue Matching', schedule: 'Every 10 sec' },
  'event-maintenance': { label: 'Event Maintenance', schedule: 'Every 1 min' },
  'cleanup-stale-sessions': { label: 'Session Cleanup', schedule: 'Every 15 min' },
  'generate-upcoming-holidays': { label: 'Holiday Generation', schedule: 'Monthly (1st)' },
  'cleanup-temporary-interests': { label: 'Temp Interest Cleanup', schedule: 'Daily 2AM UTC' },
};

export function CronStatusPanel({
  cronStatus,
  showCronStatus,
  setShowCronStatus,
}: {
  cronStatus: { jobName: string; lastRun: number; lastDuration: number; lastStatus: string; lastDetails: string | null; lastError: string | null }[] | undefined;
  showCronStatus: boolean;
  setShowCronStatus: (v: boolean) => void;
}) {
  return (
    <Card className="p-4">
      <button
        type="button"
        className="flex items-center gap-2 w-full text-left"
        onClick={() => setShowCronStatus(!showCronStatus)}
      >
        <HugeiconsIcon icon={Activity01Icon} className="size-5 text-muted-foreground" />
        <h3 className="text-lg font-black uppercase tracking-tight flex-1">
          Cron Jobs Status
        </h3>
        <Badge variant="outline" className="text-xs">
          {cronStatus ? `${cronStatus.length} jobs` : '...'}
        </Badge>
      </button>
      {showCronStatus && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {cronStatus === undefined ? (
              <p className="text-sm text-muted-foreground col-span-full">Loading...</p>
            ) : (
              Object.entries(cronLabels).map(([jobName, info]) => {
                const entry = cronStatus.find((e) => e.jobName === jobName);
                const state = entry?.lastStatus ?? 'pending';
                const stateColor = statusColorMap[state] ?? 'text-yellow-500 border-yellow-500/30 bg-yellow-500/5';
                return (
                  <Card key={jobName} className="p-3 border-border/50">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate">{info.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{info.schedule}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${stateColor}`}>
                        {state}
                      </span>
                    </div>
                    <div className="mt-2 text-[10px] text-muted-foreground space-y-0.5">
                      <p>Last: {entry?.lastRun ? formatCronTime(entry.lastRun) : '—'}</p>
                      <p>Duration: {entry?.lastDuration != null ? `${entry.lastDuration}ms` : '—'}</p>
                      {entry?.lastDetails && (
                        <p className="truncate" title={entry.lastDetails}>{entry.lastDetails}</p>
                      )}
                      {entry?.lastError && (
                        <p className="text-red-400 truncate" title={entry.lastError}>Error: {entry.lastError}</p>
                      )}
                      {!entry && (
                        <p className="text-yellow-500">No runs recorded yet</p>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
          {cronStatus && cronStatus.length === 0 && (
            <p className="text-[10px] text-muted-foreground text-center py-2">
              No cron run logs found. Jobs will appear here after their first execution.
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
