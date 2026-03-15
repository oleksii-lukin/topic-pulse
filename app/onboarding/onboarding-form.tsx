"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AvatarUpload } from "@/components/AvatarUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Id } from "@/convex/_generated/dataModel";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Briefcase01Icon,
  UserGroupIcon,
  Airplane01Icon,
  SchoolIcon,
  WaveIcon,
  InformationCircleIcon,
  ArrowRight01Icon,
  ArrowLeft01Icon,
  Tick01Icon,
  Search01Icon,
  CodeIcon,
  PaintBrush01Icon,
  Sun01Icon,
  Sun02Icon,
  Moon02Icon,
  BedIcon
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

export function OnboardingForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    username: "Alex Rivers",
    avatarUrl: "",
    language: "en",
    cefrLevel: "B2",
    goals: [] as string[],
    interests: [] as Id<"interests">[],
    availability: [] as { day: string; slots: string[] }[],
  });

  const updateData = useMutation(api.users.updateOnboardingData);
  const completeOnboarding = useMutation(api.users.completeOnboarding);
  const allInterests = useQuery((api as any).interests?.listAll);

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
        {/* Left Side: Identity */}
        <div className="w-1/2 bg-muted border-r border-border flex flex-col items-center justify-center p-12 lg:p-24 relative animate-in slide-in-from-left duration-700">
          <div className="absolute top-8 left-8 flex items-center gap-2">
            <div className="bg-primary p-1.5 shadow-lg shadow-primary/10">
              <HugeiconsIcon icon={WaveIcon} className="size-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-foreground">Topic-Pulse</span>
          </div>

          <div className="max-w-md w-full">
            <div className="mb-12">
              <h1 className="text-4xl lg:text-5xl font-black text-foreground leading-tight mb-4">
                Let's build your <span className="text-primary">Identity.</span>
              </h1>
              <p className="text-lg text-muted-foreground font-medium">Step 1 of 2: Personalized profile setup.</p>
            </div>

            <div className="space-y-8">
              <AvatarUpload
                value={formData.avatarUrl}
                onChange={(url) => setFormData((prev) => ({ ...prev, avatarUrl: url }))}
              />

              <div className="mt-6 text-center">
                <input
                  className="text-2xl font-bold bg-transparent border-none focus:ring-0 text-center text-foreground placeholder:text-muted-foreground w-full outline-none"
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData((prev) => ({ ...prev, username: e.target.value }))}
                  placeholder="Public Username"
                />
                <p className="text-sm text-muted-foreground font-medium mt-1 uppercase tracking-widest">Public Username</p>
              </div>

              <div className="bg-primary p-8 text-primary-foreground shadow-2xl shadow-primary/10 animate-in zoom-in-95 delay-300 duration-500 fill-mode-both">
                <div className="flex items-center gap-3 mb-4">
                  <HugeiconsIcon icon={InformationCircleIcon} className="size-5 text-primary-foreground/70" />
                  <span className="text-xs font-bold uppercase tracking-widest text-primary-foreground/90">Why this matters?</span>
                </div>
                <p className="text-sm font-medium leading-relaxed opacity-90">
                  Your interests and availability help our AI engine predict the perfect mission cards and group members for you in real-time.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Foundation */}
        <div className="w-1/2 h-full overflow-y-auto custom-scrollbar p-12 lg:p-24 bg-white">
          <div className="max-w-xl mx-auto">
            <section className="mb-12">
              <label className="block text-sm font-bold text-muted-foreground uppercase tracking-widest mb-6">What language do you want to practice?</label>
              <div className="grid grid-cols-2 gap-4">
                <button className="flex flex-col items-center p-4 border-2 border-primary bg-primary/5 transition-all hover:shadow-md">
                  <span className="text-3xl mb-2">🇬🇧</span>
                  <span className="font-bold text-foreground">English</span>
                  <span className="text-xs text-primary font-medium">Selected</span>
                </button>
                {["ES", "FR", "DE"].map((lang) => (
                  <div key={lang} className="relative flex flex-col items-center p-4 border-2 border-border bg-muted opacity-60">
                    <span className="text-3xl mb-2">{lang === "ES" ? "🇪🇸" : lang === "FR" ? "🇫🇷" : "🇩🇪"}</span>
                    <span className="font-bold text-muted-foreground">{lang === "ES" ? "Spanish" : lang === "FR" ? "French" : "German"}</span>
                    <span className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-[1px]">
                      <span className="bg-foreground text-background text-[10px] font-black px-2 py-0.5 rounded-none uppercase tracking-wider">Coming Soon</span>
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-12">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <label className="block text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">Your Proficiency Level</label>
                  <p className="text-xs text-muted-foreground/70">Where do you stand currently? (CEFR Scale)</p>
                </div>
                <div className="bg-primary text-primary-foreground px-3 py-1 text-lg font-black shadow-lg shadow-primary/10">
                  {formData.cefrLevel}
                </div>
              </div>
              <div className="relative px-2">
                <input
                  className="w-full h-2 bg-muted appearance-none cursor-pointer accent-primary"
                  max="5"
                  min="0"
                  step="1"
                  type="range"
                  value={CEFR_LEVELS.findIndex(l => l.id === formData.cefrLevel)}
                  onChange={(e) => setFormData(prev => ({ ...prev, cefrLevel: CEFR_LEVELS[parseInt(e.target.value)].id }))}
                />
                <div className="flex justify-between mt-4 px-1">
                  {CEFR_LEVELS.map((level) => (
                    <div key={level.id} className="text-center">
                      <span className="block text-xs font-bold text-foreground">{level.id}</span>
                      <span className="text-[10px] text-muted-foreground">{level.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="mb-12">
              <label className="block text-sm font-bold text-muted-foreground uppercase tracking-widest mb-6">Select your primary goals (Pick 2-3)</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {GOALS.map((goal) => {
                  const isActive = formData.goals.includes(goal.id);
                  return (
                    <button
                      key={goal.id}
                      onClick={() => handleGoalToggle(goal.id)}
                      className={cn(
                        "text-left p-5 border-2 transition-all hover:shadow-lg flex flex-col gap-3 group active:scale-95",
                        isActive
                          ? "bg-primary border-primary shadow-xl shadow-primary/10 text-primary-foreground"
                          : "border-border bg-background hover:border-primary/20"
                      )}
                    >
                      <div className={cn(
                        "w-12 h-12 flex items-center justify-center transition-all shadow-sm",
                        isActive ? "text-primary bg-background scale-110" : "text-muted-foreground bg-muted group-hover:text-primary group-hover:bg-primary/5"
                      )}>
                        <HugeiconsIcon icon={goal.icon} className="size-6" />
                      </div>
                      <div>
                        <h4 className={cn("font-bold text-sm leading-tight", isActive ? "text-primary-foreground" : "text-foreground")}>{goal.title}</h4>
                        <p className={cn("text-xs mt-1", isActive ? "text-primary-foreground/70" : "text-muted-foreground")}>{goal.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="pt-8 flex items-center justify-end border-t border-border">
              <button
                onClick={handleNext}
                className="bg-primary text-primary-foreground px-10 py-4 font-black shadow-xl shadow-primary/10 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                Next Step
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="min-h-screen bg-background font-display text-foreground antialiased">
        <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden">
          <div className="layout-container flex h-full grow flex-col">
            <header className="flex items-center justify-between whitespace-nowrap border-b border-border px-4 md:px-10 py-3 bg-background/50 backdrop-blur-sm sticky top-0 z-50">
              <div className="flex items-center gap-4">
                <div className="text-primary size-8 flex items-center justify-center">
                  <HugeiconsIcon icon={WaveIcon} className="size-7" />
                </div>
                <h2 className="text-foreground text-lg font-bold leading-tight tracking-[-0.015em]">
                  Topic-Pulse
                </h2>
              </div>
            </header>

            <main className="flex flex-1 justify-center py-8">
              <div className="layout-content-container flex flex-col max-w-[1024px] flex-1 px-4 md:px-10">
                {/* Progress Bar */}
                <div className="flex flex-col gap-3 mb-8">
                  <div className="flex gap-6 justify-between items-end">
                    <p className="text-foreground text-base font-semibold leading-normal">
                      Step 2 of 2: Personalize Your Experience
                    </p>
                    <p className="text-primary text-sm font-bold leading-normal">100%</p>
                  </div>
                  <div className="h-2 bg-muted overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: "100%" }}></div>
                  </div>
                  <p className="text-muted-foreground text-sm font-normal">
                    Almost there! Just a few more details.
                  </p>
                </div>

                {/* Section 1: Interest Selection */}
                <section className="mb-12">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <h2 className="text-foreground text-2xl font-bold leading-tight tracking-[-0.015em]">
                      Select Interests
                    </h2>
                    <div className="w-full md:w-80">
                      <div className="flex w-full items-stretch h-12 bg-background border border-border focus-within:border-primary transition-colors">
                        <div className="text-muted-foreground flex items-center justify-center pl-4">
                          <HugeiconsIcon icon={Search01Icon} className="size-5" />
                        </div>
                        <input
                          className="w-full bg-transparent border-none focus:ring-0 text-foreground placeholder:text-muted-foreground/50 px-4 text-base outline-none"
                          placeholder="Search interests..."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {(allInterests as any)?.map((interest: any) => {
                      const isSelected = formData.interests.includes(interest._id);
                      return (
                        <div
                          key={interest._id}
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              interests: isSelected
                                ? prev.interests.filter((id) => id !== interest._id)
                                : [...prev.interests, interest._id],
                            }))
                          }
                          className={`group cursor-pointer flex flex-col gap-3 p-5 transition-all outline-none hover:shadow-lg relative border-2 ${isSelected
                            ? "border-primary bg-primary/5 shadow-md"
                            : "border-border bg-background hover:border-primary"
                            }`}
                        >
                          {isSelected && (
                            <div className="absolute top-3 right-3 text-primary">
                              <HugeiconsIcon icon={Tick01Icon} className="size-5" />
                            </div>
                          )}
                          <div className="text-primary">
                            <HugeiconsIcon
                              icon={interest.category === "Tech" ? CodeIcon : PaintBrush01Icon}
                              className="size-8"
                            />
                          </div>
                          <div>
                            <h3 className="text-foreground text-base font-bold leading-tight">
                              {interest.name}
                            </h3>
                            <p className="text-muted-foreground text-sm">{interest.category}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Section 2: Weekly Availability */}
                <section className="mb-12">
                  <div className="mb-6">
                    <h2 className="text-foreground text-2xl font-bold leading-tight tracking-[-0.015em]">
                      Weekly Availability
                    </h2>
                    <p className="text-muted-foreground text-sm mt-1">
                      Select the times you are free for language sessions.
                    </p>
                  </div>
                  <div className="overflow-x-auto border border-border bg-background shadow-sm">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr>
                          <th className="p-4 border-b border-border bg-muted/50"></th>
                          {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => (
                            <th
                              key={day}
                              className="p-4 border-b border-border min-w-[100px] text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-center"
                            >
                              {day}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {["Morning", "Afternoon", "Evening", "Late Night"].map((slot) => (
                          <tr key={slot} className="border-b border-border last:border-none">
                            <td className="p-4 bg-muted/50 border-r border-border">
                              <div className="flex items-center gap-3">
                                <HugeiconsIcon
                                  icon={slot === "Morning"
                                    ? Sun01Icon
                                    : slot === "Afternoon"
                                      ? Sun02Icon
                                      : slot === "Evening"
                                        ? Moon02Icon
                                        : BedIcon}
                                  className="size-5 text-muted-foreground"
                                />
                                <span className="text-sm font-bold text-foreground/70">{slot}</span>
                              </div>
                            </td>
                            {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => {
                              const slotId = slot.toLowerCase().replace(" ", "_");
                              const isSelected = formData.availability.find((a) => a.day === day)?.slots.includes(slotId);
                              return (
                                <td key={day} className="p-2">
                                  <div
                                    onClick={() => {
                                      setFormData((prev) => {
                                        const dayAvail = prev.availability.find((a) => a.day === day) || {
                                          day,
                                          slots: [],
                                        };
                                        const newSlots = isSelected
                                          ? dayAvail.slots.filter((s) => s !== slotId)
                                          : [...dayAvail.slots, slotId];
                                        const otherDays = prev.availability.filter((a) => a.day !== day);
                                        return {
                                          ...prev,
                                          availability: [...otherDays, { day, slots: newSlots }],
                                        };
                                      });
                                    }}
                                    className={`h-10 w-full cursor-pointer border-2 transition-all flex items-center justify-center ${isSelected
                                      ? "bg-primary/5 border-primary text-primary"
                                      : "bg-muted border-transparent hover:bg-primary/5"
                                      }`}
                                  >
                                    {isSelected && <HugeiconsIcon icon={Tick01Icon} className="size-4" />}
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Footer Navigation */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-border">
                  <button
                    onClick={() => setStep(1)}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 border border-border text-foreground/70 font-bold hover:bg-muted transition-colors"
                  >
                    <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
                    Go Back
                  </button>
                  <button
                    onClick={handleNext}
                    className="w-full sm:w-auto flex items-center justify-center gap-3 px-12 py-5 bg-primary text-primary-foreground font-black shadow-2xl shadow-primary/10 hover:scale-105 active:scale-95 transition-all group"
                  >
                    Finish Setup
                    <HugeiconsIcon icon={Tick01Icon} className="size-6 group-hover:rotate-12 transition-transform" />
                  </button>
                </div>
              </div>
            </main>
            <footer className="py-10 text-center text-slate-400 dark:text-slate-600 text-sm">
              <p>© 2026 Topic-Pulse Language Club. All rights reserved.</p>
            </footer>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
