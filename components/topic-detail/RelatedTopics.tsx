"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRightIcon, Book02Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface RelatedTopicsProps {
  topics: { _id: string; name: string; description?: string; sessionCount: number }[];
}

export function RelatedTopics({ topics }: RelatedTopicsProps) {
  if (!topics || topics.length === 0) {
    return (
      <div className="space-y-6">
        <h3 className="text-lg font-bold">Related Topics</h3>
        <div className="p-6 bg-muted/30 border border-border rounded-none text-center">
          <HugeiconsIcon icon={Book02Icon} className="size-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No related topics available yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">Related Topics</h3>
        <Badge variant="secondary" className="text-xs">
          {topics.length} topics
        </Badge>
      </div>

      <div className="space-y-3">
        {topics.slice(0, 5).map((topic) => (
          <Link
            key={topic._id}
            href={`/topic/${topic._id}`}
            className="block p-4 bg-card border border-border hover:border-primary/50 hover:bg-muted/30 transition-all duration-200 group"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                  {topic.name}
                </h4>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                  {topic.description || "Explore this related topic"}
                </p>
                {topic.sessionCount > 0 && (
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-[8px] px-1.5 py-0.5">
                      {topic.sessionCount} sessions
                    </Badge>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 ml-4">
                <HugeiconsIcon icon={ArrowRightIcon} className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {topics.length > 5 && (
        <Button variant="outline" className="w-full" size="sm">
          View All Related Topics
        </Button>
      )}
    </div>
  );
}
