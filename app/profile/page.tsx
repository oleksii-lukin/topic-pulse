"use client";

import { useState } from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Location01Icon,
  Tick01Icon,
  CircleLock01Icon,
  AiGenerativeIcon,
  UserGroupIcon,
  Time02Icon,
  Settings02Icon,
  Add01Icon,
  Rocket01Icon,
  InformationCircleIcon,
  Video01Icon,
  MoreVerticalIcon,
  StarIcon,
  CheckmarkCircle01Icon
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { MOCK_AVATAR_URL } from "@/lib/constants";

const PERMANENT_INTERESTS = [
  { name: "Technology", active: false },
  { name: "Coding", active: true },
  { name: "Gaming", active: false },
  { name: "Travel", active: true },
  { name: "Art & Design", active: false },
  { name: "Startups", active: true },
  { name: "Movies", active: true },
  { name: "Cooking", active: false },
];

const TEMPORARY_BOOSTS = [
  { name: "AI Ethics", active: true },
  { name: "Cyberpunk 2077", active: true },
];

const BUDDIES = [
  {
    name: "Elena Vance",
    level: "C1 Native",
    lastActive: "2d ago",
    status: "online",
    avatar: MOCK_AVATAR_URL,
  },
  {
    name: "Marcus Chen",
    level: "B2 Upper",
    lastActive: "Offline",
    status: "offline",
    avatar: MOCK_AVATAR_URL,
  },
  {
    name: "Sophie Weber",
    level: "A2 Basic",
    lastActive: "In a Session",
    status: "busy",
    avatar: MOCK_AVATAR_URL,
  },
];

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState("interests");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-border p-8 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="relative group">
                <div className="w-28 h-28 overflow-hidden shadow-xl transition-transform group-hover:scale-[1.02]">
                  <Image
                    src={MOCK_AVATAR_URL}
                    alt="Alex Rivers"
                    width={112}
                    height={112}
                    className="object-cover"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground text-[10px] font-black px-2.5 py-1 border-4 border-background shadow-lg">
                  LVL 42
                </div>
              </div>
              <h2 className="mt-6 text-2xl font-black tracking-tight text-foreground">Alex Rivers</h2>
              <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                <HugeiconsIcon icon={Location01Icon} className="size-4" />
                <span>London, UK</span>
              </div>

              <div className="mt-8 bg-primary/5 border border-primary/10 p-4 w-full text-left">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest">CEFR Proficiency</span>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-primary bg-background px-2 py-0.5 border border-primary/10">
                    <HugeiconsIcon icon={CheckmarkCircle01Icon} className="size-3" />
                    Verified
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-primary text-primary-foreground text-xl font-black w-14 h-14 flex items-center justify-center shadow-lg shadow-primary/10">B2</div>
                  <div className="text-left">
                    <div className="text-base font-black text-foreground leading-tight">Upper Intermediate</div>
                    <div className="text-xs font-medium text-primary/80 mt-1 italic">Based on 12 Peer Reviews</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-border space-y-5">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-muted-foreground">Sessions Hosted</span>
                <span className="font-black text-foreground">24</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-muted-foreground">Avg. Speaking Time</span>
                <span className="font-black text-foreground">12m 40s</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-muted-foreground">Positive Feedback</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span className="text-emerald-600 font-black">98%</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden shadow-sm border-border">
            <CardHeader className="bg-muted border-b p-5 flex-row justify-between items-center space-y-0">
              <CardTitle className="text-sm font-bold flex items-center gap-2.5 text-foreground/70">
                <HugeiconsIcon icon={CircleLock01Icon} className="size-4 text-muted-foreground" />
                Safety & Blocks
              </CardTitle>
              <Badge variant="secondary" className="text-[10px] bg-muted-foreground/10 text-muted-foreground font-black uppercase rounded-none border-none">3 RESTRICTED</Badge>
            </CardHeader>
            <CardContent className="p-5">
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                You won&apos;t be matched with users you&apos;ve marked as &quot;Not Liked&quot;. This maintains your safe conversation environment.
              </p>
              <Button variant="outline" className="w-full text-xs font-bold py-2.5">
                Manage Restricted List
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-8">
          <div className="flex border-b border-border mb-10 overflow-x-auto scrollbar-hide">
            {[
              { id: "interests", label: "Interests & Topics", icon: AiGenerativeIcon },
              { id: "buddies", label: "Buddy List", icon: UserGroupIcon },
              { id: "history", label: "Session History", icon: Time02Icon },
              { id: "settings", label: "Account Settings", icon: Settings02Icon },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "pb-4 px-6 text-sm whitespace-nowrap font-semibold flex items-center gap-2 border-b-2 transition-all",
                  activeTab === tab.id
                    ? "border-primary text-primary font-bold"
                    : "border-transparent text-muted-foreground hover:text-primary"
                )}
              >
                <HugeiconsIcon icon={tab.icon} className="size-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-10">
            {activeTab === "interests" && (
              <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 mb-6">
                  <div>
                    <h3 className="text-2xl font-black text-foreground tracking-tight">Personal Interest Cloud</h3>
                    <p className="text-sm text-muted-foreground mt-1">Our AI uses these to mix custom &quot;Mission Cards&quot; for your conversations.</p>
                  </div>
                  <div className="flex items-center gap-2 bg-muted px-3 py-1.5">
                    <div className="w-24 bg-muted-foreground/10 h-1.5 overflow-hidden">
                      <div className="bg-primary h-full w-[53%] transition-all duration-1000"></div>
                    </div>
                    <span className="text-[11px] font-bold text-muted-foreground">8 / 15 Tags</span>
                  </div>
                </div>

                <Card className="p-8 border-border shadow-sm space-y-8">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Permanent Interests</label>
                      <div className="h-px flex-1 bg-border/50"></div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {PERMANENT_INTERESTS.map((interest) => (
                        <button
                          key={interest.name}
                          className={cn(
                            "px-5 py-2.5 border text-sm font-semibold transition-all flex items-center gap-2",
                            interest.active
                              ? "interest-tag-active bg-primary text-primary-foreground border-primary shadow-sm"
                              : "border-border text-foreground/70 hover:border-primary hover:text-primary hover:bg-primary/5"
                          )}
                        >
                          {interest.name}
                          {interest.active && <HugeiconsIcon icon={Tick01Icon} className="size-3" />}
                        </button>
                      ))}
                      <button className="px-5 py-2.5 border-2 border-dashed border-primary/20 text-primary text-sm font-bold flex items-center gap-2 hover:bg-primary/5 transition-colors">
                        <HugeiconsIcon icon={Add01Icon} className="size-4" />
                        Add Permanent
                      </button>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-border/50">
                    <div className="flex items-center gap-3 mb-5">
                      <label className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em]">Temporary Boosts</label>
                      <span className="bg-emerald-500 text-white text-[9px] px-2 py-0.5 font-black flex items-center gap-1 shadow-sm">
                        <HugeiconsIcon icon={Rocket01Icon} className="size-3 fill-white" />
                        ACTIVE FOR NEXT MISSION
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {TEMPORARY_BOOSTS.map((boost) => (
                        <div key={boost.name} className="bg-emerald-50 text-emerald-700 border-emerald-200 border-dashed border-2 px-5 py-2.5 text-sm font-bold flex items-center gap-3">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                          <span>{boost.name}</span>
                          <button className="text-emerald-300 hover:text-emerald-700 transition-colors">
                            <HugeiconsIcon icon={CircleLock01Icon} className="size-4" />
                          </button>
                        </div>
                      ))}
                      <button className="px-5 py-2.5 border-2 border-dashed border-emerald-300 text-emerald-600 text-sm font-bold flex items-center gap-2 bg-emerald-50/50 hover:bg-emerald-50 transition-colors">
                        <HugeiconsIcon icon={Add01Icon} className="size-4" />
                        Boost New Topic
                      </button>
                    </div>
                    <div className="mt-6 p-4 bg-muted border border-border flex items-start gap-3">
                      <HugeiconsIcon icon={InformationCircleIcon} className="size-5 text-primary" />
                      <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                        AI will temporarily prioritize combining <span className="text-primary font-bold">&quot;AI Ethics&quot;</span> and <span className="text-primary font-bold">&quot;Cyberpunk 2077&quot;</span> with your Permanent Interests in the upcoming 15-minute conversation cycle.
                      </p>
                    </div>
                  </div>
                </Card>
              </section>
            )}

            {activeTab === "buddies" && (
              <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                  <h3 className="text-2xl font-black text-foreground tracking-tight">Buddy List</h3>
                  <div className="flex gap-3">
                    <Button variant="outline" className="flex gap-2">
                      <HugeiconsIcon icon={UserGroupIcon} className="size-4" />
                      Find Buddies
                    </Button>
                    <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/10">
                      <HugeiconsIcon icon={Add01Icon} className="size-4" />
                    </Button>
                  </div>
                </div>
                <Card className="border-border overflow-hidden shadow-sm">
                  <div className="divide-y divide-border/50">
                    {BUDDIES.map((buddy) => (
                      <div key={buddy.name} className="p-5 flex items-center justify-between hover:bg-primary/5 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-background shadow-md">
                              <Image src={buddy.avatar} alt={buddy.name} width={48} height={48} className="object-cover" />
                            </div>
                            <div className={cn(
                              "absolute -bottom-1 -right-1 w-4 h-4 border-2 border-background rounded-full",
                              buddy.status === "online" ? "bg-emerald-500" : buddy.status === "busy" ? "bg-amber-500" : "bg-muted-foreground/30"
                            )}></div>
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-foreground">{buddy.name}</h4>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[9px] px-1.5 py-0.5 bg-muted rounded-md text-muted-foreground font-black tracking-tight uppercase">{buddy.level}</span>
                              <span className="text-[11px] text-muted-foreground/50 font-medium">{buddy.lastActive}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="text-primary">
                            <HugeiconsIcon icon={Video01Icon} className="size-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-muted-foreground">
                            <HugeiconsIcon icon={MoreVerticalIcon} className="size-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button variant="ghost" className="w-full py-6 text-xs font-black uppercase tracking-widest hover:text-primary transition-all border-t">
                    View All 14 Buddies
                  </Button>
                </Card>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Floating AI Notification */}
      <div className="fixed bottom-8 right-8 z-60">
        <div className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20 p-6 w-80 border-4 border-background/20 backdrop-blur-sm animate-in slide-in-from-right-10 duration-700">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-2">
              <HugeiconsIcon icon={StarIcon} className="size-4 text-primary-foreground/70 fill-primary-foreground/70" />
              <span className="bg-white/10 text-white text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter">AI Prediction</span>
            </div>
            <button className="text-white/50 hover:text-white transition-colors">
              <HugeiconsIcon icon={CircleLock01Icon} className="size-4" />
            </button>
          </div>
          <p className="text-base font-black leading-tight mb-2">&quot;Technology&quot; event starts in 4 minutes.</p>
          <p className="text-xs text-primary-foreground/90 leading-relaxed font-medium">
            We've combined <span className="text-primary-foreground font-black italic underline decoration-primary-foreground/40">Coding</span> and <span className="text-primary-foreground font-black italic underline decoration-primary-foreground/40">AI Ethics</span> for your next topic card.
          </p>
          <Button className="w-full mt-6 bg-background text-primary hover:bg-muted font-black text-sm shadow-lg transition-all flex items-center justify-center gap-2 group border-none">
            Join Event Queue
            <HugeiconsIcon icon={Rocket01Icon} className="size-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </div>
  );
}
