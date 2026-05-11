"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar01Icon,
  FlashIcon,
  ActivitySparkIcon,
  CrownIcon,
  ViewIcon,
  Award01Icon,
  BookOpen01Icon,
  Note01Icon,
  Compass01Icon
} from "@hugeicons/core-free-icons";
import { MOCK_AVATAR_URL } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { IconSvgObject } from "@/lib/types";

interface SessionCardProps {
  topic: string;
  description: string;
  host: { name: string; avatar: string; isModerator: boolean };
  level: string;
  duration: string;
  modifiers: { label: string; icon: IconSvgObject; color: string }[];
  image: string;
}

function SessionCard({ topic, description, host, level, duration, modifiers, image }: SessionCardProps) {
  return (
    <div className="group bg-card border border-border overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/10 hover:border-primary transition-all duration-500 ring-1 ring-border/50 hover:ring-primary flex flex-col md:flex-row h-full">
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
              <span className="text-xs font-bold text-slate-500">{host.name} <span className="opacity-50">hosting</span></span>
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

        <div className="flex items-center justify-between pt-6 border-t border-border mt-6">
          <div className="flex gap-4">
            {modifiers.map((mod, i) => (
              <div key={i} className={`flex items-center gap-1.5 ${mod.color}`}>
                <HugeiconsIcon icon={mod.icon} className="size-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">{mod.label}</span>
              </div>
            ))}
          </div>
          <Link href="/sign-up">
            <Button className="bg-primary text-primary-foreground px-8 py-3 font-black text-sm shadow-xl shadow-primary/10 hover:scale-105 active:scale-95 transition-all rounded-none">
              Sign up to Join
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  const [activeDay, setActiveDay] = useState("MON");

  const days = [
    { id: "MON", label: "Monday", date: "Mar 21" },
    { id: "TUE", label: "Tuesday", date: "Mar 22" },
    { id: "WED", label: "Wednesday", date: "Mar 23" },
    { id: "THU", label: "Thursday", date: "Mar 24" },
    { id: "FRI", label: "Friday", date: "Mar 25" },
    { id: "SAT", label: "Saturday", date: "Mar 26" },
    { id: "SUN", label: "Sunday", date: "Mar 27" },
  ];

  const sessionsArr = [
    {
      topic: "The Future of Remote Work & Digital Nomads",
      description: "A deep dive into how distributed teams are changing global culture and what it means for your career trajectory in the next decade.",
      host: { name: "Elena Gilbert", avatar: MOCK_AVATAR_URL, isModerator: true },
      level: "B2-C1",
      duration: "45 MINS",
      image: "https://fz0tko56wj.ufs.sh/f/mock-remote-session.webp",
      modifiers: [
        { label: "Secret Revealed", icon: ViewIcon, color: "text-primary" },
        { label: "Double Elo", icon: Award01Icon, color: "text-amber-600" },
      ],
    },
    {
      topic: "Sustainable Urban Architecture & Green Cities",
      description: "Discussing how modern cities are integrating nature into vertical spaces and the language of sustainable development.",
      host: { name: "Jeremy Gilbert", avatar: MOCK_AVATAR_URL, isModerator: false },
      level: "C1-C2",
      duration: "60 MINS",
      image: "https://fz0tko56wj.ufs.sh/f/mock-urban-session.webp",
      modifiers: [
        { label: "Vocab Booster", icon: BookOpen01Icon, color: "text-emerald-600" },
      ],
    },
  ];

  return (
    <div className="bg-background min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-slate-950 pt-32 pb-48 px-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-[60%] h-full pointer-events-none opacity-20">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary rounded-full blur-[160px] animate-pulse"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 border border-primary/30 text-primary-foreground text-[10px] font-black uppercase tracking-widest">
            <HugeiconsIcon icon={ActivitySparkIcon} className="size-3" />
            AI-ENHANCED LANGUAGE EXCHANGE
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight leading-none">
            Unlock Your <br />
            <span className="text-primary">Language Potential.</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
            Topic-Pulse uses AI to match you with compatible partners for deep, meaningful conversations. Join real-time sessions and get instant feedback.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4">
            <Link href="/sign-up">
              <Button className="bg-primary text-primary-foreground px-12 py-8 font-black text-xl shadow-2xl hover:scale-105 active:scale-95 transition-all rounded-none flex items-center gap-3 border-none">
                Get Started Free
                <HugeiconsIcon icon={FlashIcon} className="size-6" />
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button variant="outline" className="text-white border-white/20 hover:bg-white/5 px-10 py-8 font-black text-lg rounded-none transition-all">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Loop Section */}
      <section className="max-w-7xl mx-auto px-10 -mt-24 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: "AI Matching",
              desc: "Our algorithm finds partners based on your interests and proficiency level.",
              icon: Compass01Icon,
              color: "bg-primary"
            },
            {
              title: "Guided Pulses",
              desc: "Structured conversations with AI-suggested topics and live vocabulary help.",
              icon: FlashIcon,
              color: "bg-emerald-600"
            },
            {
              title: "Smart Insights",
              desc: "Post-session recaps, fluency scores, and personalized vocabulary lists.",
              icon: Note01Icon,
              color: "bg-amber-500"
            }
          ].map((feature, i) => (
            <div key={i} className="bg-card p-10 border border-border shadow-xl shadow-slate-200/50 space-y-4 hover:border-primary transition-colors">
              <div className={`w-12 h-12 ${feature.color} text-white flex items-center justify-center shadow-lg`}>
                <HugeiconsIcon icon={feature.icon} className="size-6" />
              </div>
              <h3 className="text-xl font-black text-foreground tracking-tight">{feature.title}</h3>
              <p className="text-muted-foreground font-medium text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Timetable Section (Read-Only) */}
      <section className="max-w-7xl mx-auto px-10 py-32 space-y-12">
        <div className="space-y-4 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-muted text-muted-foreground text-[10px] font-black uppercase tracking-widest">
            <HugeiconsIcon icon={Calendar01Icon} className="size-3" />
            UPCOMING SESSIONS
          </div>
          <h2 className="text-4xl font-black text-foreground tracking-tight">Explore Live Pulses</h2>
          <p className="text-muted-foreground font-medium max-w-xl mx-auto">
            Browse our scheduled sessions. Sign up to participate in discussions led by moderators and native speakers.
          </p>
        </div>

        <div className="space-y-8">
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar justify-center">
            {days.map((day) => (
              <button
                key={day.id}
                onClick={() => setActiveDay(day.id)}
                className={`flex flex-col items-center min-w-[120px] p-5 border-2 transition-all group ${activeDay === day.id
                  ? "bg-primary border-primary text-primary-foreground shadow-2xl shadow-primary/20"
                  : "bg-card border-border text-muted-foreground hover:border-primary hover:bg-primary/5 hover:text-foreground"
                  }`}
              >
                <span className={`text-[10px] font-black uppercase tracking-widest mb-1 ${activeDay === day.id ? "text-primary-foreground/70" : "text-muted-foreground group-hover:text-primary"}`}>
                  {day.label}
                </span>
                <span className="text-xl font-black">{day.date}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-8">
            {sessionsArr.map((session, i) => (
              <SessionCard key={i} {...session} />
            ))}
          </div>
        </div>

        <div className="pt-10 flex justify-center">
          <Link href="/sign-up">
            <Button className="bg-slate-950 text-white px-10 py-7 font-black text-lg hover:bg-primary transition-all rounded-none shadow-2xl shadow-slate-200 border-none">
              Join the Topic-Pulse Community
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-16 px-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary flex items-center justify-center">
              <HugeiconsIcon icon={ActivitySparkIcon} className="size-6 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tighter text-foreground">
              Topic-Pulse
            </span>
          </div>
          <div className="flex gap-8 text-sm font-bold text-muted-foreground">
            <Link href="/about" className="hover:text-primary transition-colors">About</Link>
            <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
          </div>
          <p className="text-xs font-bold text-muted-foreground/30 uppercase tracking-widest">
            &copy; 2026 TOPIC-PULSE AI
          </p>
        </div>
      </footer>
    </div>
  );
}
