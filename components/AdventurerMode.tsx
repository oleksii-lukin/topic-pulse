"use client";

import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { FlashIcon, ActivitySparkIcon } from "@hugeicons/core-free-icons";
import { MOCK_AVATAR_URL } from "@/lib/constants";
import { Id, Doc } from "@/convex/_generated/dataModel";

interface AdventurerModeProps {
  memoizedEvents: Array<{
    start: number;
    end: number;
    interestId: Id<"interests">;
    topicIds: (Id<"topics"> | null)[];
    _id: Id<"events">;
    resolvedInterest?: Doc<"interests">;
    resolvedTopics?: Doc<"topics">[];
  }>;
}

export function AdventurerMode({
  memoizedEvents
}: AdventurerModeProps) {
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  // Get events for today (timeline only needs today's events)
  const dayEvents = useMemo(() => {
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const filteredEvents = memoizedEvents.filter(event =>
      event.start >= startOfDay.getTime() && event.start <= endOfDay.getTime()
    );

    console.log(`Events for today:`, filteredEvents);

    return filteredEvents;
  }, [memoizedEvents]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Adventurer Hero: Live Now */}
      <section className="bg-slate-950 p-10 lg:p-14 text-white relative overflow-hidden shadow-2xl shadow-primary/10 group">
        <div className="absolute top-0 right-0 w-[80%] h-full pointer-events-none opacity-40">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-primary rounded-full blur-[140px] animate-pulse"></div>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row gap-12 items-center">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 bg-primary/20 backdrop-blur-md border border-primary/30 text-primary px-3 py-1">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-ping"></span>
              <span className="text-[10px] font-black uppercase tracking-widest">Live Event</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-black leading-tight tracking-tight">
              Sustainable <br /> <span className="text-primary">Urban Living.</span>
            </h1>
            <p className="text-lg text-primary-foreground/70 font-medium max-w-lg leading-relaxed">
              Join the current trending session about green architecture and the future of city planning.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-6 pt-4">
              <button className="w-full sm:w-auto bg-primary text-primary-foreground px-10 py-4 font-black shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 border-none">
                Jump In
                <HugeiconsIcon icon={FlashIcon} className="size-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-950 overflow-hidden shadow-md">
                      <Image src={MOCK_AVATAR_URL} className="w-full h-full object-cover" alt={`Avatar ${i}`} width={32} height={32} />
                    </div>
                  ))}
                </div>
                <span className="text-xs font-bold text-primary/70">24 Exploring</span>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-80 shrink-0">
            <div className="bg-primary/5 backdrop-blur-2xl p-8 border border-white/10">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-widest text-primary/70">Topic Pulse</span>
                  <HugeiconsIcon icon={ActivitySparkIcon} className="size-5 text-primary" />
                </div>
                <div className="space-y-4">
                  <div className="h-2 bg-white/10 overflow-hidden">
                    <div className="h-full bg-primary w-[85%] shadow-[0_0_20px_rgba(20,184,166,0.5)]"></div>
                  </div>
                  <p className="text-[10px] text-primary-foreground/50 font-medium leading-relaxed uppercase tracking-widest">
                    Most popular session today
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12 relative px-6">
          <div className="absolute left-[33px] top-4 bottom-4 w-0.5 bg-slate-200"></div>

          {/* Get today's live events for timeline */}
          {dayEvents
            .sort((a, b) => a.start - b.start)
            .map((event) => {
              const interest = event.resolvedInterest;
              const mainTopic = event.resolvedTopics?.[0];
              const status = currentTime >= event.start && currentTime <= event.end ? "live" : currentTime > event.end ? "completed" : "upcoming";
              
              return {
                time: new Date(event.start).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                topic: mainTopic?.name || `${interest?.name} Session`,
                host: "Topic Master", // TODO: Get real host
                status,
                eventId: event._id
              };
            })
            .map((item, i) => (
            <div key={i} className="relative pl-16 group">
              <div className={`absolute left-0 top-1 w-4 h-4 rounded-full border-4 border-background z-10 transition-transform group-hover:scale-125 ${item.status === "live" ? "bg-primary scale-125 shadow-lg shadow-primary/10 ring-4 ring-primary/5" : "bg-muted-foreground/30"
                }`}></div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-muted-foreground/50 uppercase tracking-widest">{item.time}</span>
                  {item.status === "live" && <span className="px-2 py-0.5 rounded bg-destructive text-[8px] font-black text-destructive-foreground uppercase">Live</span>}
                </div>
                <div className={`bg-card p-6 border transition-all ${item.status === "live" ? "border-primary shadow-xl shadow-primary/10" : "border-border shadow-sm opacity-60 grayscale-[0.5]"
                  }`}>
                  <h3 className="font-bold text-foreground tracking-tight">{item.topic}</h3>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xs text-muted-foreground font-medium tracking-tight">Hosted by <span className="text-foreground font-bold">{item.host}</span></span>
                    <button className={`text-xs font-black uppercase tracking-widest cursor-pointer ${item.status === "live" ? "text-primary" : "text-muted-foreground"}`}>
                      {item.status === "completed" ? "Watch Replay" : "View Details"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 space-y-8">
          <h2 className="text-2xl font-black text-foreground tracking-tight">Topic Echoes</h2>
          <div className="bg-card p-6 border border-border shadow-xl shadow-slate-200/50 space-y-6">
          {/* Get top interests by popularity */}
          {memoizedEvents
            .reduce((acc, event) => {
              const existing = acc.find(item => item.interestId === event.interestId);
              if (existing) {
                existing.count++;
              } else {
                acc.push({ interestId: event.interestId, count: 1, name: event.resolvedInterest?.name || 'Unknown' });
              }
              return acc;
            }, [] as Array<{ interestId: Id<"interests">; count: number; name: string }>)
            .sort((a, b) => b.count - a.count)
            .slice(0, 3)
            .map((interest, i) => {
              const progress = Math.min(100, Math.round((interest.count / 10) * 100)); // Mock progress based on events
              const colors = ["bg-primary", "bg-amber-500", "bg-emerald-500"];
              
              return {
                label: interest.name,
                progress,
                color: colors[i % colors.length]
              };
            })
            .map((echo, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-muted-foreground">{echo.label}</span>
                  <span className="text-muted-foreground/50">{echo.progress}%</span>
                </div>
                <div className="h-1.5 bg-muted overflow-hidden">
                  <div className={`h-full ${echo.color}`} style={{ width: `${echo.progress}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
