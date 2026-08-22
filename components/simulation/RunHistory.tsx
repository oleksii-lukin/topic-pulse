'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { StatusBadge, Metric } from './utils';

export function RunHistorySection() {
  const runs = useQuery(api.simulationRuns.listRuns);

  if (runs === undefined) {
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }

  if (runs.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-border rounded-lg">
        <p className="text-sm text-muted-foreground">No simulation runs yet</p>
      </div>
    );
  }

  const completedRuns = runs.filter((r) => r.status !== 'active');

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black uppercase tracking-tight">
          Run History ({completedRuns.length})
        </h3>
      </div>
      <div className="space-y-2">
        {completedRuns.map((run) => {
          const leftoverPct =
            run.stats.enrolledCount > 0
              ? (run.stats.leftoverCount / run.stats.enrolledCount) * 100
              : 0;
          const assignmentRate =
            run.stats.enrolledCount > 0
              ? Math.round(
                  (run.stats.assignedCount / run.stats.enrolledCount) * 100
                )
              : 0;
          const hasWarning = leftoverPct > 20;

          return (
            <Card key={run._id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={run.status} />
                    <span className="font-mono text-sm">
                      {run._id.slice(0, 8)}
                    </span>
                    {hasWarning && (
                      <Badge variant="outline" className="text-amber-500 border-amber-500">
                        High Leftover ({run.stats.leftoverCount})
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(run.startTime).toLocaleString()}
                    {run.endTime && (
                      <>
                        {' '}
                        &middot;{' '}
                        {Math.round(
                          (run.endTime - run.startTime) / 1000
                        )}{' '}
                        s duration
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-3">
                <Metric label="Enrolled" value={run.stats.enrolledCount} />
                <Metric label="Assigned" value={run.stats.assignedCount} />
                <Metric
                  label="Leftover"
                  value={run.stats.leftoverCount}
                  highlight={hasWarning}
                />
                <Metric label="Rate" value={`${assignmentRate}%`} />
                <Metric
                  label="Strategy"
                  value={run.config.selectionStrategy}
                />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
