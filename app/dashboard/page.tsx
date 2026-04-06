"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Chat01Icon,
  FlashIcon,
  Database01Icon,
  Activity01Icon,
  RefreshIcon,
  ActivitySparkIcon,
  ArrowRight01Icon,
  ViewIcon,
  Award01Icon,
  BookOpen01Icon,
  CircleArrowRight01Icon,
  Clock01Icon,
  Audit01Icon
} from "@hugeicons/core-free-icons";
import { MOCK_AVATAR_URL } from "@/lib/constants";

interface BuddyCardProps {
  name: string;
  status: string;
  activity: string;
  avatar: string;
}

function BuddyCard({ name, status, activity, avatar }: BuddyCardProps) {
  return (
    <div className="bg-white p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-center gap-4 group cursor-pointer hover:border-primary/20 ring-1 ring-slate-200/50 hover:ring-primary/10 rounded-none">
      <div className="relative">
        <Image src={avatar} alt={name} width={56} height={56} className="w-14 h-14 rounded-none object-cover shadow-lg" />
        <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-none border-4 border-white shadow-sm ${status === "online" ? "bg-emerald-500" : status === "busy" ? "bg-rose-500" : "bg-amber-500"
          }`}></div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-foreground truncate tracking-tight">{name}</p>
        <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-widest truncate mt-0.5">{activity}</p>
      </div>
      <button className="w-10 h-10 bg-slate-50 text-muted-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300 hover:bg-primary hover:text-primary-foreground shadow-xl shadow-primary/10 rounded-none">
        <HugeiconsIcon icon={Chat01Icon} className="size-5" />
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeedTopics = async () => {
    setIsSeeding(true);
    try {
      const res = await fetch("/api/generate-topics", {
        method: "POST",
        body: JSON.stringify({ action: "seed-topics" }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`Successfully seeded ${data.count} topics!`);
      } else {
        alert("Seeding failed: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Error seeding topics");
    } finally {
      setIsSeeding(false);
    }
  };

  const buddies = [
    { name: "Jordan Smith", status: "online", activity: "Ready for Pulse", avatar: MOCK_AVATAR_URL },
    { name: "Sarah Connor", status: "busy", activity: "In English Session", avatar: MOCK_AVATAR_URL },
    { name: "Mike Wazowski", status: "away", activity: "Last active 15m ago", avatar: MOCK_AVATAR_URL },
    { name: "Elena Gilbert", status: "online", activity: "Available", avatar: MOCK_AVATAR_URL },
  ];

  const modifiers = [
    { id: 1, label: "Secret Revealed", color: "text-primary", bg: "bg-primary/10", icon: ViewIcon },
    { id: 2, label: "Double Elo", color: "text-amber-600", bg: "bg-amber-50", icon: Award01Icon },
    { id: 3, label: "Vocab Booster", color: "text-emerald-600", bg: "bg-emerald-50", icon: BookOpen01Icon },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section: Live Pulse */}
      <section className="bg-slate-900 p-10 lg:p-14 text-white relative overflow-hidden shadow-2xl shadow-primary/10 ring-1 ring-white/10 group rounded-none">
        <div className="absolute top-0 right-0 w-[80%] h-full pointer-events-none opacity-40">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-primary rounded-full blur-[140px] animate-pulse"></div>
          <div className="absolute -top-20 right-0 w-80 h-80 bg-rose-500/20 rounded-full blur-[100px]"></div>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row gap-12 items-center">
          <div className="flex-1 space-y-8">
            <div className="inline-flex items-center gap-2.5 bg-primary/20 backdrop-blur-md border border-primary/30 text-primary-foreground/90 px-4 py-1.5 rounded-none">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Live Now</span>
            </div>

            <h1 className="text-4xl lg:text-7xl font-black leading-[1.05] tracking-tight text-white">
              Predicting the <br /> <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-primary/40">Future of Tech.</span>
            </h1>

            <p className="text-xl text-primary-foreground/70 font-medium max-w-lg leading-relaxed">
              Join 12 others discussing AI ethics and upcoming trends. Practice your English in a high-stakes scenario.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-6 pt-6">
              <Link href="/session/demo-session" className="w-full sm:w-auto bg-white text-slate-900 px-12 py-5 font-black shadow-xl shadow-white/5 hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-3 rounded-none">
                Join Pulse
                <HugeiconsIcon icon={FlashIcon} className="size-5 text-primary" />
              </Link>

              <button
                onClick={handleSeedTopics}
                disabled={isSeeding}
                className="w-full sm:w-auto bg-primary/20 border border-primary/30 text-primary-foreground/90 px-8 py-5 font-bold hover:bg-primary/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 rounded-none shadow-xl shadow-primary/10"
              >
                {isSeeding ? "Seeding..." : "Seed AI Topics"}
                <HugeiconsIcon icon={Database01Icon} className="size-4" />
              </button>

              <div className="flex flex-col items-center sm:items-start gap-2">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Image key={i} src={MOCK_AVATAR_URL} alt="User avatar" width={40} height={40} className="w-10 h-10 rounded-none border-2 border-slate-900 object-cover ring-2 ring-primary/20 shadow-xl shadow-black/40" />
                  ))}
                  <div className="w-10 h-10 rounded-none border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400 ring-2 ring-primary/20">
                    +8
                  </div>
                </div>
                <p className="text-[10px] uppercase font-black tracking-widest text-primary/70 ml-1">Waiting in lobby</p>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-[420px] shrink-0">
            <div className="bg-white/5 backdrop-blur-2xl p-8 border border-white/10 shadow-3xl ring-1 ring-white/5 rounded-none">
              <div className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-none bg-primary/20 flex items-center justify-center text-primary/90">
                    <HugeiconsIcon icon={Activity01Icon} className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-primary/70">Matching Mode</p>
                    <p className="text-[10px] font-bold text-primary-foreground/40">Pulse AI Engine™</p>
                  </div>
                </div>
                <div className="p-2 rounded-none bg-white/5 border border-white/5">
                  <HugeiconsIcon icon={RefreshIcon} className="size-5 animate-spin text-primary" />
                </div>
              </div>

              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <span className="text-lg font-black tracking-tight text-white">Searching...</span>
                    <span className="text-2xl font-black text-primary tracking-tighter">65%</span>
                  </div>
                  <div className="h-4 bg-white/10 rounded-none p-1 overflow-hidden">
                    <div className="h-full bg-linear-to-r from-primary to-primary/40 rounded-none w-[65%] shadow-[0_0_25px_rgba(20,184,166,0.5)] animate-pulse"></div>
                  </div>
                </div>

                <div className="p-5 rounded-none bg-primary/10 border border-primary/20 space-y-3">
                  <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={ActivitySparkIcon} className="size-4 text-primary" />
                    <p className="text-[10px] font-black uppercase tracking-[0.15em] text-primary/70">Group Prediction</p>
                  </div>
                  <p className="text-[11px] text-primary-foreground/50 font-medium leading-relaxed italic">
                    &ldquo;Analyzing interests &amp; proficiency levels for optimal group composition...&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid: Buddies & Modifiers */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
        <div className="xl:col-span-8 space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-end gap-3">
              <h2 className="text-3xl font-black text-foreground tracking-tight">Active Buddies</h2>
              <div className="px-2 py-0.5 rounded-none bg-primary text-[10px] font-black text-primary-foreground uppercase mb-1 shadow-sm shadow-primary/20">Live</div>
            </div>
            <Link href="/buddies" className="group flex items-center gap-2 text-sm font-bold text-primary hover:opacity-80 transition-all">
              View All
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {buddies.map((buddy) => (
              <BuddyCard key={buddy.name} {...buddy} />
            ))}
          </div>
        </div>

        <div className="xl:col-span-4 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-foreground tracking-tight">Modifiers</h2>
            <Link href="/modifiers" className="text-sm font-bold text-muted-foreground hover:text-primary">Info</Link>
          </div>
          <div className="bg-white p-6 border border-slate-100 shadow-xl shadow-slate-200/50 space-y-3 ring-1 ring-slate-200/50 rounded-none">
            {modifiers.map((modifier) => (
              <div key={modifier.id} className="flex items-center justify-between p-5 bg-slate-50 border border-transparent group hover:bg-white hover:border-primary/20 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 cursor-pointer rounded-none">
                <div className="flex items-center gap-5">
                  <div className={`p-3 ${modifier.bg} ${modifier.color} group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 transition-all shadow-sm ring-1 ring-black/5 rounded-none`}>
                    <HugeiconsIcon icon={modifier.icon} className="size-6" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground tracking-tight group-hover:text-primary transition-colors">{modifier.label}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary/50 transition-colors mt-0.5">Active</p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-none flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/5 transition-all">
                  <HugeiconsIcon icon={CircleArrowRight01Icon} className="size-5" />
                </div>
              </div>
            ))}

            <button className="w-full mt-4 py-6 border-2 border-dashed border-border text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary/5 hover:border-primary/40 hover:text-primary transition-all rounded-none">
              Discover More
            </button>
          </div>
        </div>
      </div>

      {/* Section: Today's History */}
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black text-foreground tracking-tight">Today&apos;s Pulses</h2>
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">March 21, 2026</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="group relative bg-white border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/20 transition-all duration-500 cursor-pointer ring-1 ring-slate-200/50 hover:ring-primary/10 rounded-none">
              <div className="h-40 bg-slate-100 relative overflow-hidden rounded-none">
                <Image src={`https://picsum.photos/seed/${i + 50}/600/400`} alt="Pulse topic" width={600} height={400} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-linear-to-t from-slate-900/80 to-transparent"></div>
                <div className="absolute bottom-4 left-4 flex gap-2">
                  <span className="px-2 py-1 rounded-none bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20">B2-C1</span>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <h3 className="font-bold text-foreground tracking-tight leading-snug group-hover:text-primary transition-colors">
                  {i === 1 ? "Impact of Quantum Computing on Cybersecurity" : "Sustainable Design Systems for Modern Web"}
                </h3>
                <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <HugeiconsIcon icon={Clock01Icon} className="size-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">45 mins</span>
                  </div>
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((j) => (
                      <div key={j} className="w-6 h-6 rounded-none border-2 border-white bg-slate-200 ring-1 ring-slate-200"></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
          <div className="border-2 border-dashed border-border flex flex-col items-center justify-center p-8 gap-4 text-muted-foreground hover:bg-primary/5 hover:border-primary/40 hover:text-primary transition-all group overflow-hidden relative rounded-none">
            <HugeiconsIcon icon={Audit01Icon} className="size-10 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">View History</span>
            <div className="absolute inset-0 bg-linear-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        </div>
      </section>
    </div>
  );
}
