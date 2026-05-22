"use client";

import { useState, useEffect } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { 
  UserGroupIcon, 
  Clock01Icon, 
  CheckmarkCircle02Icon,
  AlertCircleIcon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { useQueue } from "@/hooks/useQueue";
import { useRegistration } from "@/hooks/useRegistration";
import { Id } from "@/convex/_generated/dataModel";
import type { Doc } from "@/convex/_generated/dataModel";

interface EventStatusProps {
  event: Doc<"events"> & {
    resolvedInterest?: Doc<"interests">;
    resolvedTopics?: Doc<"topics">[];
  };
}

export function EventStatus({ event }: EventStatusProps) {
  const [timeUntilDisplay, setTimeUntilDisplay] = useState<string | null>(null);
  const { inQueue, joining, handleJoin, handleLeave } = useQueue(
    event.status === "active" ? event._id as Id<"events"> : null
  );
  const { isRegistered, registrationCount, loading, handleRegister, handleWithdraw } = useRegistration(
    event.status === "upcoming" ? event._id as Id<"events"> : null
  );

  useEffect(() => {
    const updateTime = () => {
      const now = Date.now();
      const timeUntil = event.start - now;
      const hours = Math.floor(timeUntil / (1000 * 60 * 60));
      const minutes = Math.floor((timeUntil % (1000 * 60 * 60)) / (1000 * 60));
      
      if (event.status === "upcoming") {
        if (timeUntil > 0) {
          setTimeUntilDisplay(`${hours}h ${minutes}m`);
        } else {
          setTimeUntilDisplay("Starting soon");
        }
      } else {
        setTimeUntilDisplay(null);
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, [event.start, event.status]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "active": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "completed": return "bg-gray-500/10 text-gray-500 border-gray-500/20";
      default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "upcoming": return Clock01Icon;
      case "active": return CheckmarkCircle02Icon;
      case "completed": return CheckmarkCircle02Icon;
      default: return AlertCircleIcon;
    }
  };

  const StatusIcon = getStatusIcon(event.status);

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-bold">Event Status</h3>
      
      <div className="space-y-4">
        {/* Current Status */}
        <div className={`p-4 border rounded-none flex items-center justify-between ${getStatusColor(event.status)}`}>
          <div className="flex items-center gap-3">
            <HugeiconsIcon icon={StatusIcon} className="size-5" />
            <div>
              <p className="font-medium capitalize">{event.status}</p>
              <p className="text-xs opacity-75">
                {event.status === "upcoming" && "Event has not started yet"}
                {event.status === "active" && "Event is currently running"}
                {event.status === "completed" && "Event has finished"}
              </p>
            </div>
          </div>
        </div>

        {/* Participant / Registration Capacity */}
        <div className="p-4 bg-card border border-border">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <HugeiconsIcon icon={UserGroupIcon} className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {event.status === "upcoming" ? "Registration" : "Participant Capacity"}
              </span>
            </div>
            {event.status !== "upcoming" && <Badge variant="outline">2-4 players</Badge>}
          </div>
          
          <div className="space-y-2">
            {event.status === "upcoming" ? (
              <>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Registered</span>
                  <span className="font-medium">
                    {registrationCount}{event.capacity ? `/${event.capacity}` : ""}
                  </span>
                </div>
                {event.capacity && (
                  <div className="w-full bg-muted rounded-none h-2">
                    <div
                      className="bg-primary h-2 rounded-none"
                      style={{ width: `${Math.min(100, (registrationCount / event.capacity) * 100)}%` }}
                    ></div>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  Register to save your spot for this event
                </p>
              </>
            ) : (
              <>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Current participants</span>
                  <span className="font-medium">0/4</span>
                </div>
                <div className="w-full bg-muted rounded-none h-2">
                  <div className="bg-primary h-2 rounded-none" style={{ width: "0%" }}></div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Sessions will start automatically when 2-4 participants are ready
                </p>
              </>
            )}
          </div>
        </div>

        {/* Time Until Event */}
        {event.status === "upcoming" && (
          <div className="p-4 bg-card border border-border">
            <div className="flex items-center gap-2 mb-3">
              <HugeiconsIcon icon={Clock01Icon} className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">Time Until Start</span>
            </div>
            
            <div className="text-center py-4">
              <div className="text-2xl font-bold tabular-nums">
                {timeUntilDisplay || "Loading..."}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Register to be notified when the event starts
              </p>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Quick Actions</h4>
          <div className="space-y-2">
            {event.status === "upcoming" && (
              <button
                onClick={isRegistered ? handleWithdraw : handleRegister}
                disabled={loading}
                className="w-full p-3 bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
                ) : isRegistered ? (
                  "Registered"
                ) : (
                  "Set Reminder"
                )}
              </button>
            )}
            {event.status === "active" && (
              <button
                onClick={inQueue ? handleLeave : handleJoin}
                disabled={joining}
                className="w-full p-3 bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
              >
                {inQueue ? (
                  <>
                    <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
                    In Queue...
                  </>
                ) : (
                  <>Join Event Now</>
                )}
              </button>
            )}
            <button className="w-full p-3 bg-muted border border-border hover:bg-muted/80 transition-colors text-sm">
              Share Event
            </button>
          </div>
        </div>

        {/* Event Info */}
        <div className="p-4 bg-muted/30 border border-border space-y-3">
          <h4 className="text-sm font-medium">Event Information</h4>
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Event ID</span>
              <span className="font-mono">{event._id.slice(0, 8)}...</span>
            </div>
            <div className="flex justify-between">
              <span>Interest</span>
              <span>{event.resolvedInterest?.name || "Loading..."}</span>
            </div>
            <div className="flex justify-between">
              <span>Available Topics</span>
              <span>{event.resolvedTopics?.length || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Event Type</span>
              <span className="capitalize">{event.role}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
