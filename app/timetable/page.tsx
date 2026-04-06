"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";
import { MOCK_AVATAR_URL } from "@/lib/constants";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  CrownIcon,
  Share01Icon,
  ViewOffIcon,
  Calendar01Icon,
  Note01Icon,
  Compass01Icon,
  FlashIcon,
  ActivitySparkIcon
} from "@hugeicons/core-free-icons";

interface SessionCardProps {
  topic: string;
  description: string;
  host: { name: string; avatar: string; isModerator: boolean };
  level: string;
  duration: string;
  modifiers: { label: string; icon: string; color: string }[];
  image: string;
  eventId: Id<"events">;
}

function SessionCard({ topic, description, host, level, duration, modifiers, image }: SessionCardProps) {
  return (
    <div className="group bg-card border border-border overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/10 hover:border-primary transition-all duration-500 cursor-pointer ring-1 ring-border/50 hover:ring-primary flex flex-col md:flex-row h-full">
      <div className="w-full md:w-80 relative overflow-hidden shrink-0">
        <Image src={image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={topic} fill />
        <div className="absolute inset-0 bg-linear-to-r from-slate-900/60 to-transparent"></div>
        <div className="absolute bottom-6 left-6 flex flex-col gap-2">
          <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md border border-white/30 text-white px-3 py-1 text-[10px] font-black uppercase tracking-widest">
            {level}
          </div>
          <p className="text-white/60 text-[10px] font-black uppercase tracking-[0.2em]">{duration}</p>
        </div>
      </div>

      <div className="flex-1 p-8 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Image src={host.avatar} className="w-8 h-8 rounded-full border-2 border-white shadow-sm" alt={host.name} width={32} height={32} />
                {host.isModerator && (
                  <div className="absolute -top-1 -right-1 bg-amber-400 text-white p-0.5 rounded-full ring-2 ring-white flex items-center justify-center">
                    <HugeiconsIcon icon={CrownIcon} className="size-2.5" />
                  </div>
                )}
              </div>
              <span className="text-xs font-bold text-muted-foreground">{host.name} <span className="opacity-50">hosting</span></span>
            </div>
            <div className="flex gap-2">
              <button className="p-2 bg-muted text-muted-foreground hover:bg-accent transition-colors flex items-center justify-center">
                <HugeiconsIcon icon={Share01Icon} className="size-5" />
              </button>
              <button className="p-2 bg-muted text-muted-foreground hover:bg-accent transition-colors flex items-center justify-center">
                <HugeiconsIcon icon={ViewOffIcon} className="size-5" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-black text-foreground leading-tight group-hover:text-primary transition-colors tracking-tight">
              {topic}
            </h3>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed line-clamp-2">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-border/50 mt-6">
          <div className="flex gap-4">
            {modifiers.map((mod, i) => (
              <div key={i} className={`flex items-center gap-1.5 ${mod.color}`}>
                <span className="text-lg">{mod.icon}</span>
                <span className="text-[10px] font-black uppercase tracking-widest">{mod.label}</span>
              </div>
            ))}
          </div>
          <button className="bg-primary text-primary-foreground px-8 py-3 font-black text-sm shadow-xl shadow-primary/10 hover:scale-105 active:scale-95 transition-all">
            Join Waitlist
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TimetablePage() {
  const [activeDay, setActiveDay] = useState("day-0"); // Start with today (day-0)
  const [mode, setMode] = useState<"planner" | "adventurer">("planner");

  // Fetch real data from Convex
  const interests = useQuery(api.interests.list);
  const topics = useQuery(api.topics.list, {});
  const events = useQuery(api.events.listUpcoming, { days: 14 });

  // Memoize data to prevent unnecessary re-renders
  const memoizedInterests = useMemo(() => interests || [], [interests]);
  const memoizedTopics = useMemo(() => topics || [], [topics]);
  const memoizedEvents = useMemo(() => events || [], [events]);
  
  // Get current time for status calculations
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, []);

  // Generate days for the current 2-week period starting from today
  const days = useMemo(() => {
    const today = new Date();
    const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    const weekDays = [];
    
    // Generate 14 days starting from today
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayIndex = date.getDay();
      
      weekDays.push({
        id: `day-${i}`, // Unique ID for each day
        dayName: dayNames[dayIndex], // Store day name separately for display
        label: date.toLocaleDateString('en-US', { weekday: 'long' }),
        date: `${monthNames[date.getMonth()]} ${date.getDate()}`,
        timestamp: date.getTime()
      });
    }
    return weekDays;
  }, []);

  // Get events for the selected day
  const dayEvents = useMemo(() => {
    const activeDayData = days.find(d => d.id === activeDay);
    if (!activeDayData) return [];
    
    const startOfDay = new Date(activeDayData.timestamp);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(activeDayData.timestamp);
    endOfDay.setUTCHours(23, 59, 59, 999);
    
    return memoizedEvents.filter(event => 
      event.start >= startOfDay.getTime() && event.start <= endOfDay.getTime()
    );
  }, [activeDay, days, memoizedEvents]);

  // Convert events to session cards
  const sessions = useMemo(() => {
    return dayEvents.map(event => {
      const interest = memoizedInterests.find(i => i._id === event.interestId);
      const eventTopics = memoizedTopics.filter(t => event.topicIds.includes(t._id));
      const mainTopic = eventTopics[0];
      
      // Find host (for now, use first participant or a mock host)
      const host = { name: "Topic Master", avatar: MOCK_AVATAR_URL, isModerator: true };
      // TODO: Get real host from session participants when sessions are linked
      
      // Get modifiers (other events for the same interest)
      const modifiers = dayEvents
        .filter(e => e.role === 'modifier' && e.interestId === event.interestId)
        .map(modEvent => {
          const modInterest = memoizedInterests.find(i => i._id === modEvent.interestId);
          return {
            label: modInterest?.name || 'Modifier',
            icon: modInterest?.icon || '⚡',
            color: "text-primary"
          };
        })
        .slice(0, 2);
      
      return {
        topic: mainTopic?.name || `${interest?.name} Session`,
        description: mainTopic?.description || `Discussion about ${interest?.name}`,
        host,
        level: mainTopic?.difficulty || 'B2-C1',
        duration: `${Math.round((event.end - event.start) / (1000 * 60))} MINS`,
        image: `https://picsum.photos/seed/${event._id}/800/600`,
        modifiers,
        eventId: event._id
      };
    });
  }, [dayEvents, memoizedInterests, memoizedTopics]);

  return (
    <div className="p-10 space-y-10 max-w-7xl mx-auto">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary text-primary-foreground flex items-center justify-center shadow-xl shadow-primary/10">
              <HugeiconsIcon icon={Calendar01Icon} className="size-6" />
            </div>
            <h1 className="text-4xl font-black text-foreground tracking-tight">Pulse Schedule</h1>
          </div>
          <p className="text-muted-foreground font-medium ml-1">Plan your week. Expand your horizons.</p>
        </div>

        <div className="flex bg-muted p-1.5 ring-1 ring-border">
          <button
            onClick={() => setMode("planner")}
            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold transition-all ${mode === "planner" ? "bg-card text-primary shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground"
              }`}
          >
            <HugeiconsIcon icon={Note01Icon} className="size-5" />
            Planner
          </button>
          <button
            onClick={() => setMode("adventurer")}
            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold transition-all ${mode === "adventurer" ? "bg-card text-primary shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground"
              }`}
          >
            <HugeiconsIcon icon={Compass01Icon} className="size-5" />
            Adventurer
          </button>
        </div>
      </div>

      {mode === "planner" ? (
        <div className="space-y-8">
          {/* Horizontal Date Tabs - Grouped by Weeks */}
          <div className="flex gap-6 overflow-x-auto pb-4 custom-scrollbar no-scrollbar">
            {Array.from({ length: Math.ceil(days.length / 7) }, (_, weekIndex) => {
              const weekDays = days.slice(weekIndex * 7, (weekIndex + 1) * 7);
              const isFirstWeek = weekIndex === 0;
              const isLastWeek = weekIndex === Math.ceil(days.length / 7) - 1;
              const isCurrentWeek = weekDays.some(day => day.id === activeDay);
              
              return (
                <div 
                  key={`week-${weekIndex}`}
                  className={`flex gap-4 p-4 border-2 transition-all ${
                    isCurrentWeek 
                      ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" 
                      : "border-border bg-card"
                  } ${
                    isFirstWeek ? "rounded-r-lg" : isLastWeek ? "rounded-l-lg" : "rounded-lg"
                  }`}
                >
                  {weekDays.map((day) => (
                    <button
                      key={day.id}
                      onClick={() => setActiveDay(day.id)}
                      className={`flex flex-col items-center min-w-[120px] p-5 border-2 transition-all group ${
                        activeDay === day.id
                          ? "bg-primary border-primary text-primary-foreground shadow-2xl shadow-primary/20"
                          : "bg-background border-border text-muted-foreground hover:border-primary hover:bg-primary/5 hover:text-foreground"
                      }`}
                    >
                      <span className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                        activeDay === day.id 
                          ? "text-primary-foreground/70" 
                          : "text-muted-foreground group-hover:text-primary"
                      }`}>
                        {day.dayName}
                      </span>
                      <span className="text-xl font-black">{day.date}</span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>

          {/* Session Cards */}
          <div className="grid grid-cols-1 gap-8">
            {sessions.map((session) => (
              <div key={session.eventId} className="h-full">
                <SessionCard {...session} />
              </div>
            ))}
          </div>
        </div>
      ) : (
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
                          <img src={MOCK_AVATAR_URL} className="w-full h-full object-cover" />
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
                  const interest = memoizedInterests.find(interest => interest._id === event.interestId);
                  const eventTopics = memoizedTopics.filter(t => event.topicIds.includes(t._id));
                  const mainTopic = eventTopics[0];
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
              {memoizedInterests
                .slice(0, 3)
                .map((interest, i) => {
                  const interestEvents = memoizedEvents.filter(e => e.interestId === interest._id);
                  const progress = Math.min(100, Math.round((interestEvents.length / 10) * 100)); // Mock progress based on events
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
      )}
    </div>
  );
}
