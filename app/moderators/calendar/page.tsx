'use client';

import { useQuery } from 'convex/react';
import { useMemo } from 'react';
import { redirect } from 'next/navigation';

import { api } from '@/convex/_generated/api';
import { DaySchedulePanel } from '@/components/planner/DaySchedulePanel';

export default function ModeratorCalendarPage() {
  const user = useQuery(api.users.currentUser);
  const today = useMemo(() => new Date(), []);

  // Redirect if not authenticated or not moderator/admin
  if (user === undefined) {
    // Loading state
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-center min-h-64">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  if (!user || (user.role !== 'moderator' && user.role !== 'admin')) {
    redirect('/dashboard');
  }

  return <DaySchedulePanel today={today} mode="moderator" />;
}
