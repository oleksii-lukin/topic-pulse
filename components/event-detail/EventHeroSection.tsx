"use client";

import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Clock01Icon,
  UserGroupIcon,
  CalendarIcon
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import type { Doc } from "@/convex/_generated/dataModel";

interface EventHeroSectionProps {
  event: Doc<"events">;
  interest: Doc<"interests">;
}

export function EventHeroSection({ event, interest }: EventHeroSectionProps) {
  const startTimeStr = new Date(event.start).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  const durationMins = Math.round((event.end - event.start) / (1000 * 60));
  const dateStr = new Date(event.start).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  return (
    <section className="bg-slate-950 py-20 text-white relative overflow-hidden border-b border-white/5">
      {/* Abstract Background Design */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-linear-to-br from-primary/30 to-transparent"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-primary/10 blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <Badge variant="outline" className="px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] border-primary/50 text-primary bg-primary/5 rounded-none">
              {interest.name} • {durationMins} Mins
            </Badge>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight">
              {interest.name} Pulse <br />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-primary/40">
                Live Conversation Event
              </span>
            </h1>

            <p className="text-slate-400 text-lg md:text-xl font-medium max-w-xl leading-relaxed">
              Join a live conversation session focused on {interest.name.toLowerCase()}. Connect with peers, practice your English, and explore engaging topics in real-time.
            </p>

            <div className="flex flex-wrap gap-6 pt-4">
              <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md px-6 py-4 border border-white/10 shadow-2xl">
                <HugeiconsIcon icon={CalendarIcon} className="size-5 text-primary" />
                <span className="text-sm font-bold tracking-tight">{dateStr}</span>
              </div>
              <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md px-6 py-4 border border-white/10 shadow-2xl">
                <HugeiconsIcon icon={Clock01Icon} className="size-5 text-primary" />
                <span className="text-sm font-bold tracking-tight">{startTimeStr}</span>
              </div>
              <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md px-6 py-4 border border-white/10 shadow-2xl">
                <HugeiconsIcon icon={UserGroupIcon} className="size-5 text-primary/80" />
                <span className="text-sm font-bold tracking-tight">2-4 Players</span>
              </div>
            </div>
          </div>

          <div className="relative aspect-video bg-slate-900 border border-white/10 shadow-2xl group cursor-pointer overflow-hidden">
            <Image
              alt="Event Introduction"
              className="w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-700"
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=800&fit=crop"
              fill
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <button className="w-24 h-24 bg-primary/90 rounded-none flex items-center justify-center hover:scale-110 transition-transform shadow-2xl group/play border border-white/20">
                <HugeiconsIcon icon={UserGroupIcon} className="size-10 text-primary-foreground" />
              </button>
            </div>
            <div className="absolute bottom-6 left-6 bg-black/60 backdrop-blur-xl px-4 py-2 border border-white/10 text-[10px] font-black uppercase tracking-[0.2em]">
              {interest.name} Event
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
