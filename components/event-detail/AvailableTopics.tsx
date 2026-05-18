"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Book02Icon,
  UserGroupIcon,
  Clock01Icon,
  ArrowRightIcon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQueue } from "@/hooks/useQueue";
import type { Doc, Id } from "@/convex/_generated/dataModel";

interface AvailableTopicsProps {
  topics: any[];
  eventId: Id<"events">;
  preferredLanguages?: string[];
}

export function AvailableTopics({ topics, eventId, preferredLanguages = [] }: AvailableTopicsProps) {
  const { inQueue, joining, handleJoin: handleJoinQueue, handleLeave: handleLeaveQueue } = useQueue(eventId);

  if (!topics || topics.length === 0) {
    return (
      <div className="space-y-6">
        <h2 className="text-3xl font-black tracking-tighter uppercase">Available Topics</h2>
        <div className="p-8 bg-muted/30 border border-border text-center">
          <HugeiconsIcon icon={Book02Icon} className="size-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Topics Coming Soon</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Topics for this event are being prepared. Check back soon or join the waiting list to be notified when topics are available.
          </p>
          <Button className="mt-4" size="lg" onClick={inQueue ? handleLeaveQueue : handleJoinQueue} disabled={joining}>
            {inQueue ? (
              <span className="flex items-center gap-2">
                <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
                In Queue...
              </span>
            ) : (
              "Join Waiting List"
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-3xl font-black tracking-tighter uppercase">Available Topics</h2>
        <p className="text-muted-foreground">
          Choose from these engaging conversation topics for the {topics.length} available sessions
        </p>
      </div>

      <div className="grid gap-6">
        {topics.map((topic, index) => (
          <div
            key={topic._id}
            className="p-6 bg-card border border-border hover:border-primary/50 transition-all duration-200 group"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-4 mb-3">
                  <Badge variant="outline" className="text-[8px] px-2 py-1">
                    Topic {index + 1}
                  </Badge>
                  {topic.sessionCount > 0 && (
                    <Badge variant="secondary" className="text-[8px]">
                      {topic.sessionCount} sessions
                    </Badge>
                  )}
                  {topic.difficulty && (
                    <Badge variant="outline" className="text-[8px] border-blue-200 text-blue-600">
                      {topic.difficulty}
                    </Badge>
                  )}
                </div>

                <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                  {topic.name}
                </h3>

                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {topic.description || "Explore this engaging topic in a live conversation session with peers."}
                </p>

                <div className="flex items-center gap-6 text-xs text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <HugeiconsIcon icon={Book02Icon} className="size-3" />
                    {topic.vocabulary?.length || 0} words
                  </div>
                  <div className="flex items-center gap-1">
                    <HugeiconsIcon icon={Clock01Icon} className="size-3" />
                    15-30 min
                  </div>
                  <div className="flex items-center gap-1">
                    <HugeiconsIcon icon={UserGroupIcon} className="size-3" />
                    2-4 players
                  </div>
                </div>

                {topic.vocabulary && topic.vocabulary.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {topic.vocabulary.slice(0, 3).map((v: any, i: number) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-muted text-xs rounded border border-border"
                      >
                        {v.word}
                      </span>
                    ))}
                    {topic.vocabulary.length > 3 && (
                      <span className="px-2 py-1 bg-muted text-xs rounded border border-border">
                        +{topic.vocabulary.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 ml-6">
                <Link href={`/topic/${topic._id}`}>
                  <Button variant="outline" size="sm" className="group/btn">
                    View Details
                    <HugeiconsIcon icon={ArrowRightIcon} className="size-3 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Button
                  size="sm"
                  className="w-full"
                  onClick={inQueue ? handleLeaveQueue : handleJoinQueue}
                  disabled={joining}
                >
                  {inQueue ? (
                    <span className="flex items-center gap-2">
                      <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
                      In Queue
                    </span>
                  ) : (
                    "Join Session"
                  )}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-6 border-t border-border">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Not finding what you&apos;re looking for?
          </p>
          <Button variant="outline">
            Suggest a Topic
          </Button>
        </div>
      </div>
    </div>
  );
}
