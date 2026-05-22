"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Share01Icon,
  ViewOffIcon,
  Clock01Icon,
  ArrowDown01Icon,
  Loading03Icon,
  CheckmarkCircle02Icon,
} from "@hugeicons/core-free-icons";
import { Id, Doc } from "@/convex/_generated/dataModel";
import { TemporaryInterestSelection } from "./TemporaryInterestSelection";
import { Button } from "@/components/ui/button";
import { useRegistration } from "@/hooks/useRegistration";

export type PulseModifier = Pick<
  Doc<"interests">,
  "_id" | "name" | "description" | "icon"
>;


export interface SessionCardProps {
  topic: string;
  description: string;
  host: { name: string; avatar: string; isModerator: boolean; location?: string };
  level: string;
  duration: string;
  time: string;
  interests: PulseModifier[];
  userTemporaryInterests: Array<{
    interestId: Id<"interests">;
    enabled: boolean;
  }>;
  userPermanentInterests: Id<"interests">[];
  onToggleInterest: (interestId: Id<"interests">, enabled: boolean) => void;
  image: string;
  eventId: Id<"events">;
  status?: string;
  registrationCount?: number;
  participants?: {
    avatars: string[];
    currentCount: number;
    maxCount: number;
  };
  isLive?: boolean;
  provider?: string;
  historicalModifiers?: PulseModifier[];
}

export function SessionCard({
  topic,
  description,
  host,
  level,
  duration,
  time,
  interests,
  userTemporaryInterests,
  userPermanentInterests,
  onToggleInterest,
  image,
  eventId,
  status,
  registrationCount,
  participants,
  isLive,
  provider,
  historicalModifiers
}: SessionCardProps) {

  const { isRegistered, loading, handleRegister, handleWithdraw } = useRegistration(
    status === "upcoming" ? eventId : null
  );

  const uniqueInterests = useMemo(
    () => interests.filter((i, idx, arr) => arr.findIndex((x) => x._id === i._id) === idx),
    [interests]
  );

  const uniqueHistoricalModifiers = useMemo(() => {
    const interestIds = new Set(uniqueInterests.map((i) => i._id));
    return (historicalModifiers ?? []).filter(
      (m, idx, arr) => arr.findIndex((x) => x._id === m._id) === idx && !interestIds.has(m._id)
    );
  }, [historicalModifiers, uniqueInterests]);

  return (
    <div className="group bg-card border border-border overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/10 hover:border-primary transition-all duration-500 cursor-pointer ring-1 ring-border/50 hover:ring-primary flex flex-col md:flex-row h-full">
      <div className="w-full md:w-80 relative overflow-hidden shrink-0">
        <Image src={image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={topic} fill />
        <div className="absolute inset-0 bg-linear-to-r from-slate-900/60 to-transparent"></div>

        {/* Play button overlay */}
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
            <div className="w-0 h-0 border-l-20 border-l-white border-t-12 border-t-transparent border-b-12 border-b-transparent ml-1"></div>
          </div>
        </div>

        {/* Provider/Live Badge */}
        {(provider || isLive) && (
          <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase flex items-center gap-1">
            {isLive && <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>}
            {provider || 'LIVE'}
          </div>
        )}

        <div className="absolute bottom-6 left-6 flex flex-col gap-2">
          <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md border border-white/30 text-white px-3 py-1 text-[10px] font-black uppercase tracking-widest">
            {level}
          </div>
          <p className="text-white/60 text-[10px] font-black uppercase tracking-[0.2em]">{duration}</p>
        </div>
      </div>

      <div className="flex-1 p-8 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-1 pr-8">
            <span className="text-blue-600 font-bold text-lg">{time}</span>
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
            <h3 className="text-2xl font-bold mb-4 hover:text-blue-600 cursor-pointer">{topic}</h3>

            <div className="flex items-center gap-3 mb-6">
              <div className="relative">
                <Image src={host.avatar} className="w-10 h-10 rounded-full" alt={host.name} width={40} height={40} />
                {host.isModerator && (
                  <span className="absolute -top-1 -right-1 text-[10px]">👑</span>
                )}
              </div>
              <div>
                <p className="text-sm font-bold flex items-center gap-1">
                  {host.name}
                  {host.location && <span className="text-slate-400 font-normal ml-1">{host.location}</span>}
                </p>
                <div className="flex gap-1 mt-0.5">
                  <span className="text-xs font-bold px-1.5 py-0.5 rounded-md border bg-purple-50 text-purple-600 border-purple-200">
                    {level}
                  </span>
                  {host.isModerator && (
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter self-center">Moderator</span>
                  )}
                </div>
              </div>
            </div>

            <p className="text-sm text-muted-foreground font-medium leading-relaxed line-clamp-2">
              {description}
            </p>
          </div>
        </div>

        {/* Interactive Interests Section */}
        {interests && interests.length > 0 && (
          <div className="mb-6 p-5 bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Current Pulse</h4>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                  <span className="text-[10px] font-bold text-blue-600">Active Interests</span>
                </div>
              </div>
              <div className="flex flex-col lg:flex-row gap-3 pb-2">
                {uniqueInterests.map((interest) => (
                  <TemporaryInterestSelection
                    key={interest._id}
                    interest={interest}
                    temporaryInterests={userTemporaryInterests}
                    userPermanentInterests={userPermanentInterests}
                    onToggle={onToggleInterest}
                  />
                ))}
              </div>
            </div>

            {/* Historical Modifiers */}
            {uniqueHistoricalModifiers.length > 0 && (
              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer list-none py-2 border-t border-slate-200/60 mt-2">
                  <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={Clock01Icon} className="text-slate-400 text-lg size-5" />
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">History of Today&apos;s Pulses ({uniqueHistoricalModifiers.length})</span>
                  </div>
                  <HugeiconsIcon icon={ArrowDown01Icon} className="text-slate-400 group-open:rotate-180 transition-transform size-5" />
                </summary>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 pb-2">
                  {uniqueHistoricalModifiers.map((modifier) => (
                    <TemporaryInterestSelection
                      key={modifier._id}
                      interest={modifier}
                      temporaryInterests={userTemporaryInterests}
                      userPermanentInterests={userPermanentInterests}
                      onToggle={onToggleInterest}
                    />
                  ))}
                </div>
              </details>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 mt-auto">
          {/* Participant Information */}
          {participants && (
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {participants.avatars.slice(0, 3).map((avatar, i) => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white overflow-hidden shadow-md">
                    <Image src={avatar} className="w-full h-full object-cover" alt={`Participant ${i + 1}`} width={32} height={32} />
                  </div>
                ))}
                {participants.currentCount > 3 && (
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                    +{participants.currentCount - 3}
                  </div>
                )}
              </div>
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                {participants.currentCount}/{participants.maxCount} joined
              </span>
            </div>
          )}

          {/* Enhanced CTAs */}
          <div className="flex gap-2">
            <Button
              asChild
              variant="link"
              className="text-primary hover:bg-primary/5 rounded-none font-black text-xs uppercase tracking-widest no-underline"
            >
              <Link href={`/event/${eventId}`}>
                Learn More
              </Link>
            </Button>
            {status === "upcoming" ? (
              <Button
                onClick={isRegistered ? handleWithdraw : handleRegister}
                disabled={loading}
                className="px-8 rounded-none bg-primary text-primary-foreground hover:bg-primary/90 font-black text-xs uppercase tracking-widest"
              >
                {loading ? (
                  <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
                ) : isRegistered ? (
                  "Registered"
                ) : (
                  "Book Session"
                )}
              </Button>
            ) : status === "active" ? (
              <Button
                asChild
                className="px-8 rounded-none bg-primary text-primary-foreground hover:bg-primary/90 font-black text-xs uppercase tracking-widest"
              >
                <Link href={`/event/${eventId}`}>
                  Join Session
                </Link>
              </Button>
            ) : null}
            {status === "upcoming" && registrationCount !== undefined && (
              <span className="text-xs text-muted-foreground self-center">
                {registrationCount} registered
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
