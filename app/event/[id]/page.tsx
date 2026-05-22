"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { HugeiconsIcon } from "@hugeicons/react";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// Event Detail Components
import { EventHeroSection } from "@/components/event-detail/EventHeroSection";
import { AvailableTopics } from "@/components/event-detail/AvailableTopics";
import { EventDescription } from "@/components/event-detail/EventDescription";
import { EventSchedule } from "@/components/event-detail/EventSchedule";
import { ParticipantsPanel } from "@/components/event-detail/ParticipantsPanel";
import { EventStatus } from "@/components/event-detail/EventStatus";
import { BottomBar } from "@/components/event-detail/BottomBar";

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const eventId = id as Id<"events">;

  const eventData = useQuery(api.events.getById, { id: eventId });
  const currentUser = useQuery(api.users.currentUser);
  const preferredLanguages = currentUser?.preferredLanguages ?? [];

  if (eventData === undefined) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8 animate-pulse">
        <Skeleton className="h-[400px] w-full rounded-none" />
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-8">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <div className="lg:col-span-5 space-y-8">
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (eventData === null) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <HugeiconsIcon icon={InformationCircleIcon} className="size-12 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Event Not Found</h1>
        <p className="text-muted-foreground">The event you are looking for does not exist or has been removed.</p>
        <Link href="/timetable">
          <Button variant="outline">Back to Schedule</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-32">
      <EventHeroSection
        event={eventData}
        interest={eventData.resolvedInterest!}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-12 gap-12">
          {/* Left Column: Event Information */}
          <div className="lg:col-span-7 space-y-12">
            <EventDescription event={eventData} />
            <EventSchedule event={eventData} />
            <AvailableTopics
              topics={eventData.resolvedTopics || []}
              eventId={eventData._id}
              preferredLanguages={preferredLanguages}
            />
          </div>

          {/* Right Column: Community & Status */}
          <div className="lg:col-span-5 space-y-8">
            <ParticipantsPanel />
            <EventStatus event={eventData} />
          </div>
        </div>
      </main>

      <BottomBar eventId={eventData._id} status={eventData.status} capacity={eventData.capacity} />
    </div>
  );
}
