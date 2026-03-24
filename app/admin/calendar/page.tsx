'use client';

import { useQuery } from 'convex/react';
import { useMemo } from 'react';

import { api } from '@/convex/_generated/api';
import { Doc } from "@/convex/_generated/dataModel";
import { DaySchedulePanel } from '@/components/admin/DaySchedulePanel';

export default function CalendarPage() {
  const events = useQuery(api.events.listUpcoming, {}) as Doc<"events">[] | undefined;
  const topics = useQuery(api.topics.list, {}) as Doc<"topics">[] | undefined;
  const today = useMemo(() => new Date(), []);

  if (events === undefined || topics === undefined) {
    return <div>Loading...</div>;
  }

  return <DaySchedulePanel today={today} events={events} topics={topics} />;
}
