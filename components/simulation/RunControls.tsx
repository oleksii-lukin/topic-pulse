'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { StatusBadge } from './utils';
import { CronStatusPanel } from './CronStatusPanel';
import { RunActionSummary } from './RunActionSummary';
import { RunActivityFeed } from './RunActivityFeed';

export function RunControlsSection() {
  const [targetBotCount, setTargetBotCount] = useState(20);
  const [strategy, setStrategy] = useState<'random' | 'metric_based'>('random');
  const [targetEventId, setTargetEventId] = useState('any');
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [actionTypeFilter, setActionTypeFilter] = useState<string>('all');
  const [showCronStatus, setShowCronStatus] = useState(true);

  const startRunAndEnroll = useMutation(api.simulationRuns.startRunAndEnroll);
  const stopRun = useMutation(api.simulationRuns.stopRun);
  const resetRun = useMutation(api.simulationRuns.resetRun);
  const runs = useQuery(api.simulationRuns.listRuns);
  const events = useQuery(api.events.listUpcoming, {});
  const cronStatus = useQuery(api.cronLogger.getCronStatus);

  const activeRun = runs?.find((r) => r.status === 'active');
  const effectiveRunId = (selectedRunId ?? activeRun?._id ?? null) as Id<'simulationRuns'> | null;

  const runActions = useQuery(
    api.simulationLogger.getRunActions,
    effectiveRunId ? { runId: effectiveRunId, limit: 100 } : 'skip'
  );

  const runStats = useQuery(
    api.simulationLogger.getRunStats,
    effectiveRunId ? { runId: effectiveRunId } : 'skip'
  );

  const botIds = useMemo((): Id<'users'>[] => {
    if (!runActions) return [];
    const ids = runActions
      .filter((a): a is typeof a & { botId: Id<'users'> } => !!a.botId)
      .map((a) => a.botId);
    return [...new Set(ids)];
  }, [runActions]);

  const botNames = useQuery(
    api.botProfiles.getBotNamesByIds,
    botIds.length > 0 ? { ids: botIds } : 'skip'
  );

  const botNameMap = useMemo(() => {
    const map = new Map<string, string>();
    if (botNames) {
      botIds.forEach((id, i) => {
        map.set(id, botNames[i] || 'Bot');
      });
    }
    return map;
  }, [botNames, botIds]);

  const handleStart = useCallback(async () => {
    try {
      await startRunAndEnroll({
        config: {
          targetBotCount,
          selectionStrategy: strategy,
          targetEventId: targetEventId !== 'any'
            ? (targetEventId as Id<'events'>)
            : undefined,
        },
      });
    } catch (e: any) {
      console.error('Failed to start run:', e);
    }
  }, [targetBotCount, strategy, targetEventId, startRunAndEnroll]);

  const handleStop = useCallback(async () => {
    if (!activeRun) return;
    try {
      await stopRun({ runId: activeRun._id });
    } catch (e: any) {
      console.error('Failed to stop run:', e);
    }
  }, [activeRun, stopRun]);

  const handleReset = useCallback(
    async (runId: Id<'simulationRuns'>) => {
      try {
        await resetRun({ runId });
      } catch (e: any) {
        console.error('Failed to reset run:', e);
      }
    },
    [resetRun]
  );

  return (
    <div className="space-y-6">
      {activeRun && (
        <Card className="p-4 border-primary/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge variant="default" className="animate-pulse">
                ACTIVE
              </Badge>
              <div>
                <p className="text-sm font-bold">
                  Run {activeRun._id.slice(0, 8)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Enrolled: {activeRun.stats.enrolledCount} &middot; Started:{' '}
                  {new Date(activeRun.startTime).toLocaleTimeString()}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="destructive" size="sm" onClick={handleStop}>
                Stop
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleReset(activeRun._id)}
              >
                Reset
              </Button>
            </div>
          </div>
          <RunActionSummary stats={runStats} className="mt-3" />
        </Card>
      )}

      <CronStatusPanel
        cronStatus={cronStatus}
        showCronStatus={showCronStatus}
        setShowCronStatus={setShowCronStatus}
      />

      <Card className="p-4">
        <h3 className="text-lg font-black uppercase tracking-tight mb-4">
          Start New Run
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bot-count">Number of Bots (10–50)</Label>
            <Input
              id="bot-count"
              type="number"
              min={10}
              max={50}
              value={targetBotCount}
              onChange={(e) =>
                setTargetBotCount(Math.max(10, Math.min(50, Number(e.target.value))))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="strategy">Selection Strategy</Label>
            <Select
              value={strategy}
              onValueChange={(v) => setStrategy(v as 'random' | 'metric_based')}
            >
              <SelectTrigger id="strategy">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="random">Random</SelectItem>
                <SelectItem value="metric_based">Metric Based (CEFR)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="event">Target Event (optional)</Label>
            <Select value={targetEventId} onValueChange={setTargetEventId}>
              <SelectTrigger id="event">
                <SelectValue placeholder="Any event" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any event</SelectItem>
                {events?.map((e) => (
                  <SelectItem key={e._id} value={e._id}>
                    {e._id.slice(0, 8)} ({new Date(e.start).toLocaleDateString()})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button
          className="mt-4"
          onClick={handleStart}
          disabled={!!activeRun}
        >
          {activeRun ? 'Run Already Active' : 'Start Run'}
        </Button>
      </Card>

      {runs && runs.length > 0 && effectiveRunId && (
        <RunActivityFeed
          runId={effectiveRunId}
          actions={runActions}
          botNameMap={botNameMap}
          actionTypeFilter={actionTypeFilter}
          setActionTypeFilter={setActionTypeFilter}
          isActive={effectiveRunId === activeRun?._id}
        />
      )}

      {runs && runs.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-tight text-muted-foreground">
              All Runs
            </h3>
            {effectiveRunId && (
              <Button variant="ghost" size="sm" onClick={() => setSelectedRunId(null)}>
                Clear selection
              </Button>
            )}
          </div>
          {runs.map((run) => {
            const isSelected = effectiveRunId === run._id;
            return (
              <Card
                key={run._id}
                className={`p-3 cursor-pointer transition-colors ${isSelected ? 'ring-2 ring-primary' : ''}`}
                onClick={() => setSelectedRunId(run._id === selectedRunId ? null : run._id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={run.status} />
                    <span className="text-sm font-mono">
                      {run._id.slice(0, 8)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(run.startTime).toLocaleDateString()} {new Date(run.startTime).toLocaleTimeString()}
                    </span>
                  </div>
                  {run.status !== 'active' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); handleReset(run._id); }}
                    >
                      Reset
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
