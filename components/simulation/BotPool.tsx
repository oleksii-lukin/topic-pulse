'use client';

import { useCallback } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from './utils';

export function BotPoolSection() {
  const bots = useQuery(api.botProfiles.listBots, {});
  const rules = useQuery(api.botProfiles.listRules);
  const runs = useQuery(api.simulationRuns.listRuns);

  const enrollBot = useMutation(api.simulationRuns.enrollSingleBot);
  const unenrollBot = useMutation(api.simulationRuns.unenrollSingleBot);
  const assignRule = useMutation(api.botProfiles.assignRule);

  const activeRun = runs?.find((r) => r.status === 'active');

  const handleEnroll = useCallback(
    async (botId: Id<'users'>) => {
      if (!activeRun) return;
      try {
        await enrollBot({ botId, runId: activeRun._id });
      } catch (e: any) {
        console.error('Failed to enroll bot:', e);
      }
    },
    [activeRun, enrollBot]
  );

  const handleUnenroll = useCallback(
    async (botId: Id<'users'>) => {
      try {
        await unenrollBot({ botId });
      } catch (e: any) {
        console.error('Failed to unenroll bot:', e);
      }
    },
    [unenrollBot]
  );

  const handleAssignRule = useCallback(
    async (botId: Id<'users'>, ruleId: string) => {
      if (ruleId === 'default') return;
      try {
        await assignRule({
          botId,
          ruleId: ruleId as Id<'botBehaviorRules'>,
        });
      } catch (e: any) {
        console.error('Failed to assign rule:', e);
      }
    },
    [assignRule]
  );

  if (bots === undefined) {
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }

  if (bots.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-border rounded-lg">
        <p className="text-sm text-muted-foreground">No bot profiles yet. Use the Profile Generator to create some.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black uppercase tracking-tight">
          Bot Pool ({bots.length})
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-2 font-bold uppercase text-xs text-muted-foreground">
                Name
              </th>
              <th className="text-left py-2 px-2 font-bold uppercase text-xs text-muted-foreground">
                CEFR
              </th>
              <th className="text-left py-2 px-2 font-bold uppercase text-xs text-muted-foreground">
                ELO
              </th>
              <th className="text-left py-2 px-2 font-bold uppercase text-xs text-muted-foreground">
                Status
              </th>
              <th className="text-left py-2 px-2 font-bold uppercase text-xs text-muted-foreground">
                Rule
              </th>
              <th className="text-left py-2 px-2 font-bold uppercase text-xs text-muted-foreground">
                Enrolled
              </th>
              <th className="text-left py-2 px-2 font-bold uppercase text-xs text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {bots.map((bot) => {
              const isEnrolled = !!bot.botEnrolledInRunId;
              return (
                <tr key={bot._id} className="border-b border-border/50">
                  <td className="py-2 px-2">
                    <div className="flex items-center gap-2">
                      {bot.avatarUrl ? (
                        <img
                          src={bot.avatarUrl}
                          alt={bot.name || 'Bot'}
                          className="size-7 rounded-full shrink-0 bg-muted"
                        />
                      ) : (
                        <div className="size-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0">
                          {(bot.name || '?').charAt(0)}
                        </div>
                      )}
                      <span className="font-medium truncate max-w-[120px]">
                        {bot.name || 'Unnamed'}
                      </span>
                    </div>
                  </td>
                  <td className="py-2 px-2">
                    <Badge variant="outline" className="text-xs">
                      {bot.cefrLevel || 'B1'}
                    </Badge>
                  </td>
                  <td className="py-2 px-2 font-mono text-xs">{bot.eloRating}</td>
                  <td className="py-2 px-2">
                    <StatusBadge status={bot.botPresenceState || 'offline'} />
                  </td>
                  <td className="py-2 px-2">
                    <Select
                      value={bot.botBehaviorRuleId || 'default'}
                      onValueChange={(v) => handleAssignRule(bot._id, v)}
                    >
                      <SelectTrigger className="h-7 text-xs">
                        <SelectValue placeholder="Default" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default">Default (always available)</SelectItem>
                        {rules?.map((r) => (
                          <SelectItem key={r._id} value={r._id}>
                            {r.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="py-2 px-2">
                    {isEnrolled ? (
                      <Badge variant="default" className="text-xs">
                        Yes
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs">
                        No
                      </Badge>
                    )}
                  </td>
                  <td className="py-2 px-2">
                    {isEnrolled ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => handleUnenroll(bot._id)}
                      >
                        Unenroll
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => handleEnroll(bot._id)}
                        disabled={!activeRun}
                        title={!activeRun ? 'No active run' : undefined}
                      >
                        Enroll
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
