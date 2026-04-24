"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { 
  Clock01Icon, 
  UserGroupIcon, 
  CalendarIcon,
  TimerIcon 
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";

interface EventScheduleProps {
  event: {
    start: number;
    end: number;
  };
}

export function EventSchedule({ event }: EventScheduleProps) {
  const startTime = new Date(event.start);
  const endTime = new Date(event.end);
  const duration = Math.round((event.end - event.start) / (1000 * 60));
  
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <section className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-3xl font-black tracking-tighter uppercase">Schedule & Timing</h2>
        <p className="text-muted-foreground">
          Important timing information for this event
        </p>
      </div>

      <div className="grid gap-6">
        {/* Main Schedule Info */}
        <div className="p-6 bg-card border border-border space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/10 flex items-center justify-center">
              <HugeiconsIcon icon={CalendarIcon} className="size-4 text-primary" />
            </div>
            <h3 className="text-lg font-bold">Event Timing</h3>
          </div>
          
          <div className="grid gap-4">
            <div className="flex items-center justify-between p-4 bg-muted/30 border border-border">
              <div className="flex items-center gap-3">
                <HugeiconsIcon icon={CalendarIcon} className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">Date</span>
              </div>
              <span className="text-sm font-bold">{formatDate(startTime)}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-muted/30 border border-border">
              <div className="flex items-center gap-3">
                <HugeiconsIcon icon={Clock01Icon} className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">Start Time</span>
              </div>
              <span className="text-sm font-bold">{formatTime(startTime)}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-muted/30 border border-border">
              <div className="flex items-center gap-3">
                <HugeiconsIcon icon={Clock01Icon} className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">End Time</span>
              </div>
              <span className="text-sm font-bold">{formatTime(endTime)}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-muted/30 border border-border">
              <div className="flex items-center gap-3">
                <HugeiconsIcon icon={TimerIcon} className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">Duration</span>
              </div>
              <Badge variant="outline">
                {duration} minutes
              </Badge>
            </div>
          </div>
        </div>

        {/* Session Format */}
        <div className="p-6 bg-card border border-border space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500/10 flex items-center justify-center">
              <HugeiconsIcon icon={UserGroupIcon} className="size-4 text-blue-500" />
            </div>
            <h3 className="text-lg font-bold">Session Format</h3>
          </div>
          
          <div className="grid gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Group Size</span>
              <Badge variant="secondary">2-4 participants</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Session Length</span>
              <Badge variant="secondary">15-30 minutes</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Format</span>
              <Badge variant="secondary">Video conversation</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Language Level</span>
              <Badge variant="secondary">Mixed levels</Badge>
            </div>
          </div>
        </div>

        {/* Important Notes */}
        <div className="p-6 bg-orange-500/5 border border-orange-500/20 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-500/10 flex items-center justify-center">
              <HugeiconsIcon icon={TimerIcon} className="size-4 text-orange-500" />
            </div>
            <h3 className="text-lg font-bold text-orange-500">Important Notes</h3>
          </div>
          
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-orange-500 mt-0.5">•</span>
              <span>Please join 2-3 minutes early to ensure your camera and microphone are working</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-500 mt-0.5">•</span>
              <span>Sessions start promptly at the scheduled time</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-500 mt-0.5">•</span>
              <span>Make sure you have a stable internet connection for the best experience</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-500 mt-0.5">•</span>
              <span>Find a quiet space where you can speak freely without interruptions</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
