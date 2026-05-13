'use client';

import { useQuery } from 'convex/react';
import { useMemo } from 'react';

import { api } from '@/convex/_generated/api';
import { Doc } from "@/convex/_generated/dataModel";
import { DaySchedulePanel } from '@/components/planner/DaySchedulePanel';

export default function CalendarPage() {
  const today = useMemo(() => new Date(), []);
  return <DaySchedulePanel today={today} mode="admin" />;
}
