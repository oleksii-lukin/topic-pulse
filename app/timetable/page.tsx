"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CrownIcon,
  Share01Icon,
  ViewOffIcon,
  ViewIcon,
  Award01Icon,
  BookOpen01Icon,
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
  modifiers: { label: string; icon: any; color: string }[];
  image: string;
}

function SessionCard({ topic, description, host, level, duration, modifiers, image }: SessionCardProps) {
  return (
    <div className="group bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-indigo-100/40 hover:border-indigo-100 transition-all duration-500 cursor-pointer ring-1 ring-slate-200/50 hover:ring-indigo-100 flex flex-col md:flex-row h-full">
      <div className="w-full md:w-80 relative overflow-hidden shrink-0">
        <img src={image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={topic} />
        <div className="absolute inset-0 bg-linear-to-r from-slate-900/60 to-transparent"></div>
        <div className="absolute bottom-6 left-6 flex flex-col gap-2">
          <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md border border-white/30 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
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
                <img src={host.avatar} className="w-8 h-8 rounded-full border-2 border-white shadow-sm" alt={host.name} />
                {host.isModerator && (
                  <div className="absolute -top-1 -right-1 bg-amber-400 text-white p-0.5 rounded-full ring-2 ring-white flex items-center justify-center">
                    <HugeiconsIcon icon={CrownIcon} className="size-2.5" />
                  </div>
                )}
              </div>
              <span className="text-xs font-bold text-slate-500">{host.name} <span className="opacity-50">hosting</span></span>
            </div>
            <div className="flex gap-2">
              <button className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:bg-slate-100 transition-colors flex items-center justify-center">
                <HugeiconsIcon icon={Share01Icon} className="size-5" />
              </button>
              <button className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:bg-slate-100 transition-colors flex items-center justify-center">
                <HugeiconsIcon icon={ViewOffIcon} className="size-5" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors tracking-tight">
              {topic}
            </h3>
            <p className="text-sm text-slate-500 font-medium leading-relaxed line-clamp-2">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-slate-50 mt-6">
          <div className="flex gap-4">
            {modifiers.map((mod, i) => (
              <div key={i} className={`flex items-center gap-1.5 ${mod.color}`}>
                <HugeiconsIcon icon={mod.icon} className="size-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">{mod.label}</span>
              </div>
            ))}
          </div>
          <button className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl shadow-indigo-100 hover:scale-105 active:scale-95 transition-all">
            Join Waitlist
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TimetablePage() {
  const [activeDay, setActiveDay] = useState("MON");
  const [mode, setMode] = useState<"planner" | "adventurer">("planner");

  const days = [
    { id: "MON", label: "Monday", date: "Mar 21" },
    { id: "TUE", label: "Tuesday", date: "Mar 22" },
    { id: "WED", label: "Wednesday", date: "Mar 23" },
    { id: "THU", label: "Thursday", date: "Mar 24" },
    { id: "FRI", label: "Friday", date: "Mar 25" },
    { id: "SAT", label: "Saturday", date: "Mar 26" },
    { id: "SUN", label: "Sunday", date: "Mar 27" },
  ];

  const sessions = [
    {
      topic: "The Future of Remote Work & Digital Nomads",
      description: "A deep dive into how distributed teams are changing global culture and what it means for your career trajectory in the next decade.",
      host: { name: "Elena Gilbert", avatar: "https://i.pravatar.cc/150?u=elena", isModerator: true },
      level: "B2-C1",
      duration: "45 MINS",
      image: "https://picsum.photos/seed/remote/800/600",
      modifiers: [
        { label: "Secret Revealed", icon: ViewIcon, color: "text-indigo-600" },
        { label: "Double Elo", icon: Award01Icon, color: "text-amber-600" },
      ],
    },
    {
      topic: "Sustainable Urban Architecture & Green Cities",
      description: "Discussing how modern cities are integrating nature into vertical spaces and the language of sustainable development.",
      host: { name: "Jeremy Gilbert", avatar: "https://i.pravatar.cc/150?u=jeremy", isModerator: false },
      level: "C1-C2",
      duration: "60 MINS",
      image: "https://picsum.photos/seed/urban/800/600",
      modifiers: [
        { label: "Vocab Booster", icon: BookOpen01Icon, color: "text-emerald-600" },
      ],
    },
  ];

  return (
    <div className="p-10 space-y-10 max-w-7xl mx-auto">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-xl shadow-indigo-100">
              <HugeiconsIcon icon={Calendar01Icon} className="size-6" />
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Pulse Schedule</h1>
          </div>
          <p className="text-slate-500 font-medium ml-1">Plan your week. Expand your horizons.</p>
        </div>

        <div className="flex bg-slate-100 p-1.5 rounded-2xl ring-1 ring-slate-200">
          <button
            onClick={() => setMode("planner")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${mode === "planner" ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200" : "text-slate-400 hover:text-slate-600"
              }`}
          >
            <HugeiconsIcon icon={Note01Icon} className="size-5" />
            Planner
          </button>
          <button
            onClick={() => setMode("adventurer")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${mode === "adventurer" ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200" : "text-slate-400 hover:text-slate-600"
              }`}
          >
            <HugeiconsIcon icon={Compass01Icon} className="size-5" />
            Adventurer
          </button>
        </div>
      </div>

      {mode === "planner" ? (
        <div className="space-y-8">
          {/* Horizontal Date Tabs */}
          <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar no-scrollbar">
            {days.map((day) => (
              <button
                key={day.id}
                onClick={() => setActiveDay(day.id)}
                className={`flex flex-col items-center min-w-[120px] p-5 rounded-[2rem] border-2 transition-all group ${activeDay === day.id
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-2xl shadow-indigo-200"
                  : "bg-white border-slate-100 text-slate-400 hover:border-indigo-100 hover:bg-indigo-50/50 hover:text-slate-600"
                  }`}
              >
                <span className={`text-[10px] font-black uppercase tracking-widest mb-1 ${activeDay === day.id ? "text-indigo-200" : "text-slate-400 group-hover:text-indigo-400"}`}>
                  {day.label}
                </span>
                <span className="text-xl font-black">{day.date}</span>
              </button>
            ))}
          </div>

          {/* Session Cards */}
          <div className="grid grid-cols-1 gap-8">
            {sessions.map((session, i) => (
              <div key={i} className="h-full">
                <SessionCard {...session} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {/* Adventurer Hero: Live Now */}
          <section className="bg-slate-900 rounded-[3rem] p-10 lg:p-14 text-white relative overflow-hidden shadow-2xl shadow-indigo-200/30 group">
            <div className="absolute top-0 right-0 w-[80%] h-full pointer-events-none opacity-40">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-indigo-500 rounded-full blur-[140px] animate-pulse"></div>
            </div>

            <div className="relative z-10 flex flex-col lg:flex-row gap-12 items-center">
              <div className="flex-1 space-y-6">
                <div className="inline-flex items-center gap-2 bg-indigo-500/20 backdrop-blur-md border border-indigo-500/30 text-indigo-300 px-3 py-1 rounded-full">
                  <span className="flex h-2 w-2 rounded-full bg-indigo-400 animate-ping"></span>
                  <span className="text-[10px] font-black uppercase tracking-widest">Live Event</span>
                </div>
                <h1 className="text-4xl lg:text-6xl font-black leading-tight tracking-tight">
                  Sustainable <br /> <span className="text-indigo-400">Urban Living.</span>
                </h1>
                <p className="text-lg text-indigo-100/70 font-medium max-w-lg leading-relaxed">
                  Join the current trending session about green architecture and the future of city planning.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-6 pt-4">
                  <button className="w-full sm:w-auto bg-white text-slate-900 px-10 py-4 rounded-2xl font-black shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2">
                    Jump In
                    <HugeiconsIcon icon={FlashIcon} className="size-5" />
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className={`w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 bg-[url('https://i.pravatar.cc/100?u=${i}')] bg-cover`}></div>
                      ))}
                    </div>
                    <span className="text-xs font-bold text-indigo-300">24 Exploring</span>
                  </div>
                </div>
              </div>

              <div className="w-full lg:w-80 shrink-0">
                <div className="bg-white/5 backdrop-blur-2xl rounded-[2.5rem] p-8 border border-white/10">
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black uppercase tracking-widest text-indigo-300">Topic Pulse</span>
                      <HugeiconsIcon icon={ActivitySparkIcon} className="size-5 text-indigo-400" />
                    </div>
                    <div className="space-y-4">
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-400 rounded-full w-[85%] shadow-[0_0_20px_rgba(129,140,248,0.5)]"></div>
                      </div>
                      <p className="text-[10px] text-indigo-100/50 font-medium leading-relaxed uppercase tracking-widest">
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

              {[
                { time: "09:00 AM", topic: "The Art of Storytelling", host: "Sarah Connor", status: "completed" },
                { time: "11:30 AM", topic: "Modern Psychology in Design", host: "Jordan Smith", status: "live" },
                { time: "02:00 PM", topic: "Quantum Computing Basics", host: "Elena Gilbert", status: "upcoming" },
              ].map((item, i) => (
                <div key={i} className="relative pl-16 group">
                  <div className={`absolute left-0 top-1 w-4 h-4 rounded-full border-4 border-slate-50 z-10 transition-transform group-hover:scale-125 ${item.status === "live" ? "bg-indigo-600 scale-125 shadow-lg shadow-indigo-100 ring-4 ring-indigo-50" : "bg-slate-300"
                    }`}></div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{item.time}</span>
                      {item.status === "live" && <span className="px-2 py-0.5 rounded bg-rose-500 text-[8px] font-black text-white uppercase">Live</span>}
                    </div>
                    <div className={`bg-white rounded-3xl p-6 border transition-all ${item.status === "live" ? "border-indigo-100 shadow-xl shadow-indigo-100/50" : "border-slate-100 shadow-sm opacity-60 grayscale-[0.5]"
                      }`}>
                      <h3 className="font-bold text-slate-900 tracking-tight">{item.topic}</h3>
                      <div className="flex items-center justify-between mt-4">
                        <span className="text-xs text-slate-400 font-medium tracking-tight">Hosted by <span className="text-slate-600 font-bold">{item.host}</span></span>
                        <button className={`text-xs font-black uppercase tracking-widest ${item.status === "live" ? "text-indigo-600" : "text-slate-400"}`}>
                          {item.status === "completed" ? "Watch Replay" : "View Details"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 space-y-8">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Topic Echoes</h2>
              <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6">
                {[
                  { label: "AI & Society", progress: 85, color: "bg-indigo-600" },
                  { label: "Global Economics", progress: 62, color: "bg-amber-500" },
                  { label: "Future of Food", progress: 45, color: "bg-emerald-500" },
                ].map((echo, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                      <span className="text-slate-500">{echo.label}</span>
                      <span className="text-slate-400">{echo.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${echo.color}`} style={{ width: `${echo.progress}%` }}></div>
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
