"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { 
  UserGroupIcon, 
  ChartUpIcon, 
  Clock01Icon, 
  StarIcon 
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";

interface TopicStatsProps {
  stats?: {
    totalInterestedUsers?: number;
    interestToInvolvementRate?: number;
    lastUpdated?: number | string;
  };
  usageCount: number;
  sessionCount: number;
}

export function TopicStats({ stats, usageCount, sessionCount }: TopicStatsProps) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-bold">Topic Statistics</h3>
      
      <div className="space-y-4">
        {/* Session Count */}
        <div className="flex items-center justify-between p-4 bg-card border border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/10 flex items-center justify-center">
              <HugeiconsIcon icon={UserGroupIcon} className="size-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Total Sessions</p>
              <p className="text-xs text-muted-foreground">Times this topic was used</p>
            </div>
          </div>
          <span className="text-lg font-bold">{sessionCount}</span>
        </div>

        {/* Usage Count */}
        <div className="flex items-center justify-between p-4 bg-card border border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500/10 flex items-center justify-center">
              <HugeiconsIcon icon={ChartUpIcon} className="size-4 text-blue-500" />
            </div>
            <div>
              <p className="text-sm font-medium">Total Usage</p>
              <p className="text-xs text-muted-foreground">Overall popularity</p>
            </div>
          </div>
          <span className="text-lg font-bold">{usageCount}</span>
        </div>

        {/* User Engagement */}
        {stats?.totalInterestedUsers && (
          <div className="flex items-center justify-between p-4 bg-card border border-border">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500/10 flex items-center justify-center">
                <HugeiconsIcon icon={StarIcon} className="size-4 text-green-500" />
              </div>
              <div>
                <p className="text-sm font-medium">Interested Users</p>
                <p className="text-xs text-muted-foreground">Users interested in this topic</p>
              </div>
            </div>
            <span className="text-lg font-bold">{stats.totalInterestedUsers}</span>
          </div>
        )}

        {/* Involvement Rate */}
        {stats?.interestToInvolvementRate && (
          <div className="flex items-center justify-between p-4 bg-card border border-border">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-500/10 flex items-center justify-center">
                <HugeiconsIcon icon={ChartUpIcon} className="size-4 text-orange-500" />
              </div>
              <div>
                <p className="text-sm font-medium">Involvement Rate</p>
                <p className="text-xs text-muted-foreground">Interest to participation</p>
              </div>
            </div>
            <Badge variant="outline">
              {Math.round(stats.interestToInvolvementRate * 100)}%
            </Badge>
          </div>
        )}

        {/* Last Updated */}
        {stats?.lastUpdated && (
          <div className="flex items-center justify-between p-4 bg-card border border-border">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-500/10 flex items-center justify-center">
                <HugeiconsIcon icon={Clock01Icon} className="size-4 text-purple-500" />
              </div>
              <div>
                <p className="text-sm font-medium">Last Updated</p>
                <p className="text-xs text-muted-foreground">Statistics refresh time</p>
              </div>
            </div>
            <span className="text-xs text-muted-foreground">
              {new Date(stats.lastUpdated).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>

      {!stats && (
        <div className="p-4 bg-muted/30 border border-border text-center">
          <p className="text-sm text-muted-foreground">
            Detailed statistics will be available once users start engaging with this topic.
          </p>
        </div>
      )}
    </div>
  );
}
