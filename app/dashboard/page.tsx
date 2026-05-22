"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "convex/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Chat01Icon,
  FlashIcon,
  Activity01Icon,
  RefreshIcon,
  ActivitySparkIcon,
  ArrowRight01Icon,
  ViewIcon,
  CircleArrowRight01Icon,
  Clock01Icon,
  Audit01Icon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";
import { MOCK_AVATAR_URL } from "@/lib/constants";
import { useQueue } from "@/hooks/useQueue";
import { useRegistration } from "@/hooks/useRegistration";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface BuddyCardProps {
  name: string;
  status: string;
  activity: string;
  avatar: string;
  userId?: Id<"users">;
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
  // Fetch real data from Convex
  const interests = useQuery(api.interests.list);
  const topics = useQuery(api.topics.list, {});
  const users = useQuery(api.users.list);
  const sessions = useQuery(api.sessions.listActive);
  
  // Get today's events (UTC day range)
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setUTCHours(0, 0, 0, 0);
  const endOfDay = new Date(now);
  endOfDay.setUTCHours(23, 59, 59, 999);
  const todayEvents = useQuery(api.events.listRange, { 
    from: startOfDay.getTime(), 
    to: endOfDay.getTime() 
  }) || [];
  
  // Memoize data to prevent unnecessary re-renders
  const memoizedInterests = useMemo(() => interests || [], [interests]);
  const memoizedTopics = useMemo(() => topics || [], [topics]);
  const memoizedUsers = useMemo(() => users || [], [users]);
  const memoizedSessions = useMemo(() => sessions || [], [sessions]);
  const memoizedTodayEvents = useMemo(() => todayEvents || [], [todayEvents]);
  
  // Get active buddies (users in active sessions)
  const activeBuddies = useMemo(() => {
    const activeUserIds = new Set(memoizedSessions.flatMap(s => s.participants.map(p => p.userId)));
    return memoizedUsers
      .filter(user => activeUserIds.has(user._id))
      .map(user => ({
        name: user.name || 'Anonymous',
        status: 'online',
        activity: 'In Active Session',
        avatar: user.avatarUrl || MOCK_AVATAR_URL,
        userId: user._id
      }))
      .slice(0, 4);
  }, [memoizedUsers, memoizedSessions]);
  
  // Get active modifiers
  const activeModifiers = useMemo(() => {
    // Filter today's events for modifier events
    const modifierEvents = memoizedTodayEvents.filter(e => e.role === 'modifier');
    return modifierEvents.map(event => {
      const interest = memoizedInterests.find(i => i._id === event.interestId);
      return {
        id: event._id,
        label: interest?.name || 'Unknown',
        color: "text-amber-600",
        bg: "bg-amber-50",
        icon: typeof interest?.icon === 'string' ? interest.icon : <HugeiconsIcon icon={interest?.icon || ViewIcon} className="text-2xl" />
      };
    }).slice(0, 3);
  }, [memoizedTodayEvents, memoizedInterests]);
  
  // Get today's pulses
  const todayPulses = useMemo(() => {
    const mainEvents = memoizedTodayEvents.filter(e => e.role === 'main');
    return mainEvents.map(event => {
      const interest = memoizedInterests.find(i => i._id === event.interestId);
      const eventTopics = memoizedTopics.filter(t => event.topicIds.includes(t._id));
      
      return {
        id: event._id,
        title: eventTopics[0]?.name || `${interest?.name} Session`,
        description: eventTopics[0]?.description || `Discussion about ${interest?.name}`,
        difficulty: eventTopics[0]?.difficulty || 'B2-C1',
        duration: 45,
        participants: memoizedSessions.filter(s => s.eventId === event._id).reduce((sum, s) => sum + s.participants.length, 0),
        status: event.status,
      };
    });
  }, [memoizedTodayEvents, memoizedInterests, memoizedTopics, memoizedSessions]);

  // Queue logic for active events, registration for upcoming
  const firstPulse = todayPulses[0];
  const firstPulseId = firstPulse?.id;
  const isFirstPulseActive = firstPulse?.status === "active";
  const isFirstPulseUpcoming = firstPulse?.status === "upcoming";

  const { inQueue, joining, handleJoin: handleJoinPulse, handleLeave: handleLeavePulse } = useQueue(
    isFirstPulseActive ? (firstPulseId as Id<"events"> | undefined) : undefined
  );
  const { isRegistered, loading: regLoading, handleRegister, handleWithdraw } = useRegistration(
    isFirstPulseUpcoming ? (firstPulseId as Id<"events"> | undefined) : undefined
  );

  return (
    <div className="space-y-12">
      {/* Hero Section: Live Pulse */}
      <section className="bg-slate-900 p-4 lg:p-6 text-white relative overflow-hidden shadow-lg shadow-primary/10 ring-1 ring-white/10 group rounded-lg">
        <div className="absolute top-0 right-0 w-[50%] h-full pointer-events-none opacity-20">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary rounded-full blur-[80px] animate-pulse"></div>
          <div className="absolute -top-12 right-0 w-50 h-50 bg-rose-500/10 rounded-full blur-[60px]"></div>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row gap-6 items-center">
          <div className="flex-1 space-y-4">
            <div className={`inline-flex items-center gap-2 backdrop-blur-md border px-2 py-1 rounded-md ${isFirstPulseActive ? "bg-primary/20 border-primary/30 text-primary-foreground/90" : "bg-blue-500/20 border-blue-500/30 text-blue-300"}`}>
              <span className={`flex h-2 w-2 relative ${!isFirstPulseActive && "hidden"}`}>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="text-[8px] font-black uppercase tracking-[0.2em]">
                {isFirstPulseActive ? "Live Now" : isFirstPulseUpcoming ? "Upcoming" : "Today"}
              </span>
            </div>

            <h1 className="text-2xl lg:text-4xl font-black leading-[1.05] tracking-tight text-white">
              Predicting the <br /> <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-primary/40">Future of Tech.</span>
            </h1>

            <p className="text-base text-primary-foreground/70 font-medium max-w-md leading-relaxed">
              Join {memoizedSessions.reduce((sum, s) => sum + s.participants.length, 0)} others discussing today&apos;s interests. Practice your English in a high-stakes scenario.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-3">
              {isFirstPulseActive && inQueue ? (
                <button
                  onClick={handleLeavePulse}
                  className="w-full sm:w-auto bg-red-500/20 text-red-400 px-6 py-2 font-black shadow-lg hover:bg-red-500/30 transition-all flex items-center justify-center gap-2 rounded-lg"
                >
                  <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
                  In Queue...
                </button>
              ) : isFirstPulseActive ? (
                <button
                  onClick={handleJoinPulse}
                  disabled={joining || !firstPulseId}
                  className="w-full sm:w-auto bg-white text-slate-900 px-6 py-2 font-black shadow-lg shadow-white/5 hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {joining ? (
                    <>
                      <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
                      Joining...
                    </>
                  ) : (
                    <>
                      Join Pulse
                      <HugeiconsIcon icon={FlashIcon} className="size-4 text-primary" />
                    </>
                  )}
                </button>
              ) : isFirstPulseUpcoming ? (
                <button
                  onClick={isRegistered ? handleWithdraw : handleRegister}
                  disabled={regLoading}
                  className="w-full sm:w-auto bg-white text-slate-900 px-6 py-2 font-black shadow-lg shadow-white/5 hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-2 rounded-lg"
                >
                  {regLoading ? (
                    <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
                  ) : isRegistered ? (
                    "Registered"
                  ) : (
                    "Book Session"
                  )}
                </button>
              ) : null}
            </div>
          </div>

          <div className="w-full lg:w-[380px] shrink-0">
            <div className="bg-white/5 backdrop-blur-xl p-6 border border-white/10 shadow-2xl ring-1 ring-white/5 rounded-none">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-none bg-primary/20 flex items-center justify-center text-primary/90">
                    <HugeiconsIcon icon={Activity01Icon} className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-primary/70">Matching Mode</p>
                    <p className="text-[9px] font-bold text-primary-foreground/40">Pulse AI Engine™</p>
                  </div>
                </div>
                <div className="p-2 rounded-none bg-white/5 border border-white/5">
                  <HugeiconsIcon icon={RefreshIcon} className="size-4 animate-spin text-primary" />
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="text-base font-black tracking-tight text-white">Searching...</span>
                    <span className="text-xl font-black text-primary tracking-tighter">65%</span>
                  </div>
                  <div className="h-3 bg-white/10 rounded-none p-1 overflow-hidden">
                    <div className="h-full bg-linear-to-r from-primary to-primary/40 rounded-none w-[65%] shadow-[0_0_20px_rgba(20,184,166,0.5)] animate-pulse"></div>
                  </div>
                </div>

                <div className="p-4 rounded-none bg-primary/10 border border-primary/20 space-y-3">
                  <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={ActivitySparkIcon} className="size-3 text-primary" />
                    <p className="text-[9px] font-black uppercase tracking-[0.15em] text-primary/70">Group Prediction</p>
                  </div>
                  <p className="text-[10px] text-primary-foreground/50 font-medium leading-relaxed italic">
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
            {activeBuddies.map((buddy) => (
              <BuddyCard key={buddy.userId || buddy.name} {...buddy} />
            ))}
          </div>
        </div>

        <div className="xl:col-span-4 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-foreground tracking-tight">Modifiers</h2>
            <Link href="/modifiers" className="text-sm font-bold text-muted-foreground hover:text-primary">Info</Link>
          </div>
          <div className="bg-white p-6 border border-slate-100 shadow-xl shadow-slate-200/50 space-y-3 ring-1 ring-slate-200/50 rounded-none">
            {activeModifiers.map((modifier) => (
              <div key={modifier.id} className="flex items-center justify-between p-5 bg-slate-50 border border-transparent group hover:bg-white hover:border-primary/20 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 cursor-pointer rounded-none">
                <div className="flex items-center gap-5">
                  <div className={`p-3 ${modifier.bg} ${modifier.color} group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 transition-all shadow-sm ring-1 ring-black/5 rounded-none`}>
                    <span className="text-2xl">{modifier.icon}</span>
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
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {todayPulses.map((pulse) => (
            <div key={pulse.id} className="group relative bg-white border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/20 transition-all duration-500 cursor-pointer ring-1 ring-slate-200/50 hover:ring-primary/10 rounded-none">
              <div className="h-40 bg-slate-100 relative overflow-hidden rounded-none">
                <Image src={`https://picsum.photos/seed/${pulse.id}/600/400`} alt="Pulse topic" width={600} height={400} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-linear-to-t from-slate-900/80 to-transparent"></div>
                <div className="absolute bottom-4 left-4 flex gap-2">
                  <span className="px-2 py-1 rounded-none bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20">{pulse.difficulty}</span>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <h3 className="font-bold text-foreground tracking-tight leading-snug group-hover:text-primary transition-colors">
                  {pulse.title}
                </h3>
                <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <HugeiconsIcon icon={Clock01Icon} className="size-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">{pulse.duration} mins</span>
                  </div>
                  <div className="flex -space-x-2">
                    {Array.from({ length: Math.min(pulse.participants, 3) }, (_, i) => (
                      <div key={i} className="w-6 h-6 rounded-none border-2 border-white bg-slate-200 ring-1 ring-slate-200"></div>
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
