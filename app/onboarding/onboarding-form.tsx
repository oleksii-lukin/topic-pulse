"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { COMMON_LANGUAGES } from "@/lib/constants";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AvatarUpload } from "@/components/AvatarUpload";
import { WeeklyAvailabilityGrid } from "@/components/WeeklyAvailabilityGrid";
import { Button } from "@/components/ui/button";
import { Id, Doc } from "@/convex/_generated/dataModel";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Briefcase01Icon,
  UserGroupIcon,
  Airplane01Icon,
  SchoolIcon,
  WaveIcon,
  ArrowRight01Icon,
  ArrowLeft01Icon,
  Tick01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";

const GOALS = [
  { id: "business", title: "Business Fluency", desc: "Presentations, emails, and professional networking.", icon: Briefcase01Icon },
  { id: "social", title: "Social Conversation", desc: "Making friends and casual everyday talk.", icon: UserGroupIcon },
  { id: "travel", title: "Travel Prep", desc: "Navigating airports, hotels, and tourist spots.", icon: Airplane01Icon },
  { id: "academic", title: "Academic Study", desc: "Preparing for exams or university courses.", icon: SchoolIcon },
];

const CEFR_LEVELS = [
  { id: "A1", title: "Beginner" },
  { id: "A2", title: "Elementary" },
  { id: "B1", title: "Intermediate" },
  { id: "B2", title: "Upper Int." },
  { id: "C1", title: "Advanced" },
  { id: "C2", title: "Mastery" },
];

type Interest = Doc<"interests">;

export function OnboardingForm() {
  const router = useRouter();
  const { user: clerkUser } = useUser();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    username: "",
    avatarUrl: "",
    language: "en",
    cefrLevel: "B2",
    goals: [] as string[],
    preferredLanguages: [] as string[],
    interests: [] as Id<"interests">[],
    availability: [] as { day: string; slots: string[] }[],
  });

  // Initialize username from Clerk user data
  useEffect(() => {
    if (clerkUser && !formData.username) {
      setFormData((prev) => ({
        ...prev,
        username: clerkUser.username || clerkUser.firstName || "",
        avatarUrl: clerkUser.imageUrl || "",
      }));
    }
  }, [clerkUser, formData.username]);

  const updateData = useMutation(api.users.updateOnboardingData);
  const completeOnboarding = useMutation(api.users.completeOnboarding);
  const allInterests = useQuery(api.interests.list) || [];
  const [search, setSearch] = useState("");

  const filteredInterests = allInterests.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.description?.toLowerCase().includes(search.toLowerCase())
  );

  const handleGoalToggle = (goalId: string) => {
    setFormData((prev) => ({
      ...prev,
      goals: prev.goals.includes(goalId)
        ? prev.goals.filter((g) => g !== goalId)
        : [...prev.goals, goalId],
    }));
  };

  const handleNext = async () => {
    if (step === 1) {
      await updateData({
        username: formData.username,
        cefrLevel: formData.cefrLevel,
        goals: formData.goals,
        preferredLanguages: formData.preferredLanguages,
        avatarUrl: formData.avatarUrl,
      });
      setStep(2);
    } else {
      await updateData({
        interests: formData.interests,
        weeklyAvailability: formData.availability,
      });
      await completeOnboarding();
      router.push("/dashboard");
    }
  };

  if (step === 1) {
    return (
      <div className="flex h-screen w-full overflow-hidden bg-white animate-in fade-in duration-700">
        <div className="w-1/2 bg-muted border-r border-border flex flex-col items-center justify-center p-12 lg:p-24 relative animate-in slide-in-from-left duration-700">
          <div className="absolute top-8 left-8 flex items-center gap-2">
            <div className="bg-primary p-1.5 shadow-lg shadow-primary/10">
              <HugeiconsIcon icon={WaveIcon} className="size-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-foreground uppercase">Topic-Pulse</span>
          </div>
          <div className="max-w-md w-full">
            <div className="mb-12">
              <h1 className="text-5xl font-black text-foreground leading-[1.1] mb-4">
                Let&apos;s build your <span className="text-primary">Identity.</span>
              </h1>
              <p className="text-sm text-muted-foreground font-black uppercase tracking-[0.2em] opacity-60">Step 1 of 2: Profile Setup</p>
            </div>
            <div className="space-y-8">
              <AvatarUpload
                value={formData.avatarUrl}
                onChange={(url) => setFormData((prev) => ({ ...prev, avatarUrl: url }))}
              />
              <div className="mt-6 text-center">
                <input
                  className="text-3xl font-black bg-transparent border-none focus:ring-0 text-center text-foreground placeholder:text-muted-foreground w-full outline-none uppercase tracking-tighter"
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData((prev) => ({ ...prev, username: e.target.value }))}
                  placeholder="USERNAME"
                />
                <p className="text-[10px] text-muted-foreground font-black mt-2 uppercase tracking-[0.3em]">Public Identity</p>
              </div>
            </div>
          </div>
        </div>
        <div className="w-1/2 h-full overflow-y-auto custom-scrollbar p-12 lg:p-24 bg-white">
          <div className="max-w-xl mx-auto space-y-16">
            <section>
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-8 block">Target Language</label>
              <div className="grid grid-cols-1 gap-4">
                <button className="flex items-center gap-4 p-6 border-2 border-primary bg-primary/5 shadow-2xl shadow-primary/10">
                  <span className="text-4xl">🇬🇧</span>
                  <div className="text-left">
                    <span className="font-black text-xl uppercase tracking-tighter">English</span>
                    <span className="block text-[10px] text-primary font-black uppercase tracking-widest mt-1">Primary Focus Selected</span>
                  </div>
                </button>
              </div>
            </section>
            <section>
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-8 block">Native / Preferred Languages</label>
              <div className="grid grid-cols-2 gap-3">
                {COMMON_LANGUAGES.map((lang) => {
                  const isActive = formData.preferredLanguages.includes(lang.id);
                  return (
                    <button
                      key={lang.id}
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        preferredLanguages: isActive
                          ? prev.preferredLanguages.filter(id => id !== lang.id)
                          : [...prev.preferredLanguages, lang.id]
                      }))}
                      className={cn(
                        "flex items-center gap-3 p-4 border-2 transition-all",
                        isActive ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/40 text-muted-foreground"
                      )}
                    >
                      <span className="text-2xl">{lang.flag}</span>
                      <span className="font-black text-xs uppercase tracking-tight">{lang.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
            <section>
              <div className="flex justify-between items-end mb-8">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">Fluency Level</label>
                <div className="bg-primary text-primary-foreground px-4 py-1.5 text-2xl font-black shadow-xl shadow-primary/20">{formData.cefrLevel}</div>
              </div>
              <div className="px-2">
                <input
                  className="w-full h-3 bg-muted appearance-none cursor-pointer accent-primary"
                  max="5" min="0" step="1" type="range"
                  value={CEFR_LEVELS.findIndex(l => l.id === formData.cefrLevel)}
                  onChange={(e) => setFormData(prev => ({ ...prev, cefrLevel: CEFR_LEVELS[parseInt(e.target.value)].id }))}
                />
                <div className="flex justify-between mt-6">
                  {CEFR_LEVELS.map((level) => (
                    <div key={level.id} className="text-center group">
                      <span className="block text-[10px] font-black text-foreground uppercase tracking-widest group-hover:text-primary transition-colors">{level.id}</span>
                      <span className="text-[8px] text-muted-foreground font-bold uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">{level.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            <section>
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-8 block">Missions & Goals</label>
              <div className="grid grid-cols-1 gap-4">
                {GOALS.map((goal) => {
                  const isActive = formData.goals.includes(goal.id);
                  return (
                    <button
                      key={goal.id}
                      onClick={() => handleGoalToggle(goal.id)}
                      className={cn(
                        "text-left p-6 border-2 transition-all flex items-center gap-6 group",
                        isActive ? "bg-primary border-primary shadow-2xl shadow-primary/20 text-primary-foreground" : "border-border bg-background hover:border-primary/40"
                      )}
                    >
                      <div className={cn("size-14 flex items-center justify-center transition-all", isActive ? "text-primary bg-background shadow-lg" : "text-muted-foreground bg-muted group-hover:bg-primary/5")}>
                        <HugeiconsIcon icon={goal.icon} className="size-8" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-black text-lg uppercase tracking-tight leading-none">{goal.title}</h4>
                        <p className={cn("text-xs mt-2 font-medium leading-relaxed opacity-60")}>{goal.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
            <div className="pt-12 flex justify-end border-t border-border">
              <Button onClick={handleNext} className="h-16 px-12 font-black text-lg uppercase tracking-tighter" size="lg">
                Phase 2 <HugeiconsIcon icon={ArrowRight01Icon} className="ml-3 size-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="min-h-screen bg-background font-display text-foreground antialiased flex flex-col">
        <header className="flex items-center justify-between border-b border-border px-8 py-6 sticky top-0 bg-background/80 backdrop-blur-xl z-50">
          <div className="flex items-center gap-4">
            <HugeiconsIcon icon={WaveIcon} className="size-8 text-primary" />
            <h2 className="text-2xl font-black uppercase tracking-tighter text-foreground">Final Sync</h2>
          </div>
        </header>

        <main className="flex-1 max-w-5xl mx-auto w-full px-8 py-16 space-y-16">
          <section className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-4">
                <h2 className="text-4xl font-black uppercase tracking-tighter">Select Interests</h2>
                <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest opacity-60">Your personal Matching Forest</p>
              </div>
              <div className="relative w-full md:w-80">
                <HugeiconsIcon icon={Search01Icon} className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                <input
                  className="w-full h-14 bg-muted/50 border-2 border-transparent focus:border-primary/50 text-foreground pl-12 pr-4 text-sm font-black uppercase tracking-tight outline-none rounded-none transition-all"
                  placeholder="Search Interests..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredInterests.map((interest) => {
                const isSelected = formData.interests.includes(interest._id);
                return (
                  <button
                    key={interest._id}
                    onClick={() => setFormData(prev => ({
                      ...prev,
                      interests: isSelected ? prev.interests.filter(id => id !== interest._id) : [...prev.interests, interest._id]
                    }))}
                    className={cn(
                      "group text-left p-6 border-2 transition-all relative flex flex-col gap-6",
                      isSelected ? "border-primary bg-primary/5 shadow-2xl shadow-primary/10" : "border-border bg-background hover:border-primary/40"
                    )}
                  >
                    <span className={cn("text-4xl transition-transform group-hover:scale-110", isSelected ? "scale-110" : "")}>{interest.icon || '📁'}</span>
                    <div>
                      <h3 className="font-black uppercase tracking-tighter text-lg leading-none">{interest.name}</h3>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase mt-2 tracking-widest opacity-60">Interest</p>
                    </div>
                    {isSelected && <HugeiconsIcon icon={Tick01Icon} className="absolute top-4 right-4 size-5 text-primary" />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-4xl font-black uppercase tracking-tighter">Weekly Availability</h2>
              <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest opacity-60">When are you free for sessions? Click headers to select entire rows/columns.</p>
            </div>
            <WeeklyAvailabilityGrid
              value={formData.availability}
              onChange={(availability) => setFormData((prev) => ({ ...prev, availability }))}
            />
          </section>

          <div className="pt-16 border-t border-border flex justify-between items-center">
            <Button variant="ghost" onClick={() => setStep(1)} className="h-14 px-8 font-black uppercase tracking-widest text-muted-foreground">
              <HugeiconsIcon icon={ArrowLeft01Icon} className="mr-3 size-5" /> Back
            </Button>
            <Button onClick={handleNext} className="h-16 px-16 font-black text-xl uppercase tracking-tighter shadow-2xl shadow-primary/20">
              Enter Club <HugeiconsIcon icon={Tick01Icon} className="ml-3 size-6" />
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return null;
}
