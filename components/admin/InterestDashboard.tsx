'use client';

import { useState, useMemo } from 'react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  TrendingUp,
  User02Icon,
  Target01Icon,
  Alert01Icon,
} from "@hugeicons/core-free-icons";

export function InterestDashboard() {
  const [limit, setLimit] = useState(20);

  const interestMetrics = useQuery(api.interests.getInterestInvolvementMetrics, {
    limit,
  });

  const opportunities = useQuery(api.interests.getInterestOpportunities, { limit: 10 });

  const metrics = useMemo(() => {
    if (!interestMetrics) return [];

    return interestMetrics.map(metric => ({
      ...metric,
      alignmentStatus: metric.interestToInvolvementRate >= 70 ? 'good' :
        metric.interestToInvolvementRate >= 40 ? 'moderate' : 'poor',
      gapSize: metric.totalInterestedUsers - metric.involvedUsers,
    }));
  }, [interestMetrics]);

  const totalPossibleUsers = useMemo(() => {
    // This is a rough estimation based on unique users across top interests
    return Math.max(...(metrics.map(m => m.totalInterestedUsers) || [0]));
  }, [metrics]);

  const averageInvolvementRate = useMemo(() => {
    if (metrics.length === 0) return 0;
    const totalRate = metrics.reduce((sum, metric) => sum + metric.interestToInvolvementRate, 0);
    return totalRate / metrics.length;
  }, [metrics]);

  const getAlignmentColor = (rate: number) => {
    if (rate >= 70) return 'bg-green-100 text-green-700 border-green-200';
    if (rate >= 40) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-red-100 text-red-700 border-red-200';
  };

  const getGapColor = (gap: number) => {
    if (gap <= 2) return 'bg-green-100 text-green-700';
    if (gap <= 10) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-primary/10 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Market Reach</CardTitle>
            <HugeiconsIcon icon={User02Icon} className="size-4 text-primary/40" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black tracking-tighter">{totalPossibleUsers}</div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Max Potential Audience</p>
          </CardContent>
        </Card>

        <Card className="border-primary/10 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Engagement Rate</CardTitle>
            <HugeiconsIcon icon={TrendingUp} className="size-4 text-primary/40" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black tracking-tighter">{averageInvolvementRate.toFixed(1)}%</div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Avg. Pulse Conversion</p>
          </CardContent>
        </Card>

        <Card className="border-primary/10 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Expansion Gaps</CardTitle>
            <HugeiconsIcon icon={Alert01Icon} className="size-4 text-amber-500/40" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black tracking-tighter">{opportunities?.length || 0}</div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Underserved Interests</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Alignment Table */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Interest Performance</h3>
            <Button variant="ghost" size="sm" onClick={() => setLimit(prev => prev + 10)} className="text-[10px] font-bold uppercase">Load More</Button>
          </div>
          <div className="space-y-3">
            {metrics.map((metric) => (
              <div key={metric.interestId} className="group bg-background border p-4 rounded-xl hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-black uppercase tracking-tight text-foreground">{metric.interestName}</span>
                      <Badge variant="outline" className={`text-[9px] font-black uppercase h-5 px-1.5 ${getAlignmentColor(metric.interestToInvolvementRate)}`}>
                        {metric.interestToInvolvementRate.toFixed(0)}% Conversion
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      <span className="flex items-center gap-1"><HugeiconsIcon icon={User02Icon} className="size-3" /> {metric.totalInterestedUsers} Enthusiasts</span>
                      <span className="flex items-center gap-1"><HugeiconsIcon icon={Target01Icon} className="size-3" /> {metric.involvedUsers} Participants</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black text-foreground">Gap: {metric.gapSize}</div>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase">Missing Users</p>
                  </div>
                </div>
              </div>
            ))}
            {metrics.length === 0 && (
              <div className="text-center py-12 bg-muted/20 border-2 border-dashed rounded-xl text-muted-foreground font-bold uppercase text-xs tracking-widest">
                No Analytics Data Yet
              </div>
            )}
          </div>
        </div>

        {/* Opportunities Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground px-1">Growth Opportunities</h3>
          <div className="space-y-3">
            {opportunities?.map((opp) => (
              <div key={opp.interestId} className="p-4 bg-amber-50/50 border border-amber-200/50 rounded-xl space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-black uppercase tracking-tight text-amber-900">{opp.interestName}</span>
                  <Badge className="bg-amber-200 text-amber-900 text-[9px] font-black border-none">Score: {opp.opportunityScore.toFixed(0)}</Badge>
                </div>
                <p className="text-[10px] font-medium leading-relaxed text-amber-800/70 italic">
                  High interest pulse detected. Recommend scheduling more topics in this area.
                </p>
              </div>
            ))}
            {!opportunities?.length && (
              <div className="p-4 bg-muted/10 border border-dashed rounded-xl text-center text-[10px] font-bold text-muted-foreground uppercase">
                Monitoring Content Gaps...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
