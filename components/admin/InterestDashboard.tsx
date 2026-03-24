'use client';

import { useState, useMemo } from 'react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  TrendingUp,
  User02Icon,
  Target01Icon,
  Alert01Icon,
  Refresh01Icon,
} from "@hugeicons/core-free-icons";

export function InterestDashboard() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'all'>('all');

  const interestMetrics = useQuery(api.interests.getInterestInvolvementMetrics, {
    categoryId: selectedCategory === 'all' ? undefined : selectedCategory,
    limit: 50,
  });

  const opportunities = useQuery(api.interests.getInterestOpportunities, { limit: 20 });

  const categories = useQuery(api.topics.getCategories);

  const filteredMetrics = useMemo(() => {
    if (!interestMetrics) return [];
    
    return interestMetrics.map(metric => ({
      ...metric,
      alignmentStatus: metric.interestToInvolvementRate >= 70 ? 'good' :
                   metric.interestToInvolvementRate >= 40 ? 'moderate' : 'poor',
      gapSize: metric.totalInterestedUsers - metric.involvedUsers,
    }));
  }, [interestMetrics]);

  const totalInterestedUsers = useMemo(() => {
    return filteredMetrics.reduce((sum, metric) => sum + metric.totalInterestedUsers, 0);
  }, [filteredMetrics]);

  const totalInvolvedUsers = useMemo(() => {
    return filteredMetrics.reduce((sum, metric) => sum + metric.involvedUsers, 0);
  }, [filteredMetrics]);

  const averageInvolvementRate = useMemo(() => {
    if (filteredMetrics.length === 0) return 0;
    const totalRate = filteredMetrics.reduce((sum, metric) => sum + metric.interestToInvolvementRate, 0);
    return totalRate / filteredMetrics.length;
  }, [filteredMetrics]);

  const getAlignmentColor = (rate: number) => {
    if (rate >= 70) return 'bg-green-100 text-green-800';
    if (rate >= 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getGapColor = (gap: number) => {
    if (gap <= 2) return 'bg-green-100 text-green-800';
    if (gap <= 5) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Interest & Involvement Analytics</h1>
          <p className="text-muted-foreground">
            Analyze user interests vs actual topic participation to identify content gaps
          </p>
        </div>
        <Button variant="outline" size="sm">
          <HugeiconsIcon icon={Refresh01Icon} className="mr-2 h-4 w-4" />
          Refresh Data
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Interested Users</CardTitle>
            <HugeiconsIcon icon={User02Icon} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalInterestedUsers}</div>
            <p className="text-xs text-muted-foreground">
              Users with topics in their interests
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Involved Users</CardTitle>
            <HugeiconsIcon icon={Target01Icon} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalInvolvedUsers}</div>
            <p className="text-xs text-muted-foreground">
              Users who joined sessions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Involvement Rate</CardTitle>
            <HugeiconsIcon icon={TrendingUp} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageInvolvementRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Interest-to-involvement conversion
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Content Gaps</CardTitle>
            <HugeiconsIcon icon={Alert01Icon} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {opportunities?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              High interest, low involvement topics
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories?.map((category) => (
              <SelectItem key={category} value={category || ''}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">Last Week</SelectItem>
            <SelectItem value="month">Last Month</SelectItem>
            <SelectItem value="all">All Time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Interest Alignment Table */}
      <Card>
        <CardHeader>
          <CardTitle>Interest vs Involvement Analysis</CardTitle>
          <CardDescription>
            Topics sorted by interest-to-involvement alignment rate
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredMetrics.map((metric) => (
              <div key={metric.topicId} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium">{metric.topicName}</h3>
                    <Badge variant="outline">{metric.category}</Badge>
                    <Badge className={getAlignmentColor(metric.interestToInvolvementRate)}>
                      {metric.interestToInvolvementRate.toFixed(1)}% conversion
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-6 text-sm text-muted-foreground">
                    <span>{metric.totalInterestedUsers} interested</span>
                    <span>{metric.involvedUsers} involved</span>
                    <span>Gap: {metric.gapSize} users</span>
                  </div>
                </div>
                <div className="text-right">
                  {metric.interestToInvolvementRate < 30 && metric.totalInterestedUsers > 5 && (
                    <Badge className="bg-red-100 text-red-800">
                      <HugeiconsIcon icon={Alert01Icon} className="mr-1 h-3 w-3" />
                      High Gap
                    </Badge>
                  )}
                  {metric.interestToInvolvementRate >= 70 && (
                    <Badge className="bg-green-100 text-green-800">
                      <HugeiconsIcon icon={Target01Icon} className="mr-1 h-3 w-3" />
                      Good Alignment
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Content Opportunities */}
      {opportunities && opportunities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Content Opportunities</CardTitle>
            <CardDescription>
              Topics with high user interest but low involvement - prioritize these in scheduling
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {opportunities.map((opportunity) => (
                <div key={opportunity.topicId} className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div>
                    <h4 className="font-medium">{opportunity.topicName}</h4>
                    <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{opportunity.totalInterestedUsers} interested</span>
                      <span>{opportunity.involvedUsers} involved</span>
                      <span>Opportunity Score: {opportunity.opportunityScore.toFixed(1)}</span>
                    </div>
                  </div>
                  <Badge className={getGapColor(opportunity.totalInterestedUsers - opportunity.involvedUsers)}>
                    {opportunity.totalInterestedUsers - opportunity.involvedUsers} gap
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
