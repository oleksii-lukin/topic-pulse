"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { HugeiconsIcon } from "@hugeicons/react";
import { 
  Clock01Icon, 
  UserGroupIcon, 
  CalendarIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface SessionHistoryProps {
  topicId: Id<"topics">;
}

export function SessionHistory({ topicId }: SessionHistoryProps) {
  const sessions = useQuery(api.sessions.getByTopic, { topicId, limit: 5 });

  if (!sessions || sessions.length === 0) {
    return (
      <section className="space-y-8">
        <div className="space-y-4">
          <h2 className="text-3xl font-black tracking-tighter uppercase">Recent Sessions</h2>
          <p className="text-muted-foreground">See how this topic has been used in recent conversations</p>
        </div>
        
        <div className="p-12 bg-muted/30 border border-border text-center">
          <HugeiconsIcon icon={CalendarIcon} className="size-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Sessions Yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            This topic hasn&apos;t been used in any sessions yet. Be the first to start a conversation using this topic!
          </p>
          <Button className="mt-6" size="lg">
            Find Available Sessions
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-3xl font-black tracking-tighter uppercase">Recent Sessions</h2>
        <p className="text-muted-foreground">See how this topic has been used in recent conversations</p>
      </div>

      <div className="space-y-4">
        {sessions.map((session) => (
          <div
            key={session._id}
            className="p-6 bg-card border border-border hover:border-primary/50 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-4 mb-3">
                  <Badge variant={session.status === "completed" ? "default" : "secondary"}>
                    {session.status}
                  </Badge>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <HugeiconsIcon icon={CalendarIcon} className="size-4" />
                    {new Date(session.startTime).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <HugeiconsIcon icon={Clock01Icon} className="size-4" />
                    {new Date(session.startTime).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={UserGroupIcon} className="size-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {session.participants.length} participants
                    </span>
                  </div>
                  
                  {session.endTime && (
                    <div className="text-sm text-muted-foreground">
                      Duration: {Math.round((session.endTime - session.startTime) / (1000 * 60))} min
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                <Button variant="outline" size="sm">
                  View Details
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-4">
        <Button variant="outline" className="w-full">
          View All Session History
        </Button>
      </div>
    </section>
  );
}
