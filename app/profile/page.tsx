"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Tick01Icon,
  AiGenerativeIcon,
  UserGroupIcon,
  Time02Icon,
  Settings02Icon,
  Add01Icon,
  Rocket01Icon,
  InformationCircleIcon,
  Search01Icon,
  Briefcase01Icon,
  Airplane01Icon,
  SchoolIcon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeeklyAvailabilityGrid } from "@/components/WeeklyAvailabilityGrid";
import { cn } from "@/lib/utils";
import { COMMON_LANGUAGES } from "@/lib/constants";

const CEFR_LEVELS = [
  { id: "A1", title: "Beginner" },
  { id: "A2", title: "Elementary" },
  { id: "B1", title: "Intermediate" },
  { id: "B2", title: "Upper Int." },
  { id: "C1", title: "Advanced" },
  { id: "C2", title: "Mastery" },
];

const GOALS = [
  { id: "business", title: "Business Fluency", desc: "Presentations, emails, and professional networking.", icon: Briefcase01Icon },
  { id: "social", title: "Social Conversation", desc: "Making friends and casual everyday talk.", icon: UserGroupIcon },
  { id: "travel", title: "Travel Prep", desc: "Navigating airports, hotels, and tourist spots.", icon: Airplane01Icon },
  { id: "academic", title: "Academic Study", desc: "Preparing for exams or university courses.", icon: SchoolIcon },
];

export default function ProfilePage() {
  const { user: clerkUser } = useUser();
  const currentUser = useQuery(api.users.currentUser);
  const allInterests = useQuery(api.interests.list) ?? [];
  const updateProfile = useMutation(api.users.updateProfile);
  const togglePermanentInterest = useMutation(api.users.togglePermanentInterest);
  const updateTemporaryInterest = useMutation(api.users.updateTemporaryInterest);
  const removeTemporaryInterest = useMutation(api.users.removeTemporaryInterest);

  const [activeTab, setActiveTab] = useState("interests");
  const [activeInterestSubTab, setActiveInterestSubTab] = useState("permanent");
  const [editingSettings, setEditingSettings] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    username: "",
    cefrLevel: "B2",
    goals: [] as string[],
    preferredLanguages: [] as string[],
    availability: [] as { day: string; slots: string[] }[],
  });

  // Populate settings form when user data loads
  useEffect(() => {
    if (currentUser) {
      setSettingsForm({
        username: currentUser.username || currentUser.name || "",
        cefrLevel: currentUser.cefrLevel || "B2",
        goals: currentUser.goals || [],
        preferredLanguages: currentUser.preferredLanguages || [],
        availability: currentUser.weeklyAvailability || [],
      });
    }
  }, [currentUser]);

  const handleSaveSettings = useCallback(async () => {
    await updateProfile({
      username: settingsForm.username,
      cefrLevel: settingsForm.cefrLevel,
      goals: settingsForm.goals,
      preferredLanguages: settingsForm.preferredLanguages,
      weeklyAvailability: settingsForm.availability,
    });
    setEditingSettings(false);
  }, [updateProfile, settingsForm]);

  const handleGoalToggle = (goalId: string) => {
    setSettingsForm((prev) => ({
      ...prev,
      goals: prev.goals.includes(goalId)
        ? prev.goals.filter((g: string) => g !== goalId)
        : [...prev.goals, goalId],
    }));
  };

  if (!currentUser) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const avatarUrl = currentUser.avatarUrl || clerkUser?.imageUrl;
  const displayName = currentUser.username || currentUser.name || clerkUser?.firstName || "User";
  const cefrLevel = currentUser.cefrLevel || "—";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-border p-8 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="relative group">
                <div className="w-28 h-28 overflow-hidden shadow-xl transition-transform group-hover:scale-[1.02]">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={displayName}
                      width={112}
                      height={112}
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center text-3xl font-black text-muted-foreground">
                      {displayName[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
              <h2 className="mt-6 text-2xl font-black tracking-tight text-foreground">{displayName}</h2>
              {currentUser.email && (
                <p className="text-sm text-muted-foreground mt-1">{currentUser.email}</p>
              )}

              <div className="mt-8 bg-primary/5 border border-primary/10 p-4 w-full text-left">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest">CEFR Proficiency</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-primary text-primary-foreground text-xl font-black w-14 h-14 flex items-center justify-center shadow-lg shadow-primary/10">{cefrLevel}</div>
                  <div className="text-left">
                    <div className="text-base font-black text-foreground leading-tight">
                      {CEFR_LEVELS.find((l) => l.id === cefrLevel)?.title || "Not set"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-border space-y-5">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-muted-foreground">Permanent Interests</span>
                <span className="font-black text-foreground">{currentUser.interests.length}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-muted-foreground">Active Boosts</span>
                <span className="font-black text-emerald-600">
                  {currentUser.temporaryInterests?.filter((t) => t.enabled).length || 0}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-muted-foreground">Goals Selected</span>
                <span className="font-black text-foreground">{currentUser.goals.length}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-8">
          <div className="flex border-b border-border mb-10 overflow-x-auto scrollbar-hide">
            {[
              { id: "interests", label: "Interests & Boosts", icon: AiGenerativeIcon },
              { id: "settings", label: "Account Settings", icon: Settings02Icon },
              { id: "buddies", label: "Buddy List", icon: UserGroupIcon },
              { id: "history", label: "Session History", icon: Time02Icon },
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
            {/* ── Interests & Boosts Tab (with nested sub-tabs) ── */}
            {activeTab === "interests" && (
              <div className="space-y-10">
                <div className="flex gap-8 border-b border-border/50">
                  <button
                    onClick={() => setActiveInterestSubTab("permanent")}
                    className={cn(
                      "pb-2 text-xs font-black uppercase tracking-widest transition-all border-b-2",
                      activeInterestSubTab === "permanent"
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Permanent Selection
                  </button>
                  <button
                    onClick={() => setActiveInterestSubTab("boosts")}
                    className={cn(
                      "pb-2 text-xs font-black uppercase tracking-widest transition-all border-b-2",
                      activeInterestSubTab === "boosts"
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Mission Boosts
                  </button>
                </div>

                {activeInterestSubTab === "permanent" ? (
                  <InterestsTab
                    currentUser={currentUser}
                    allInterests={allInterests}
                    togglePermanentInterest={togglePermanentInterest}
                  />
                ) : (
                  <BoostsTab
                    currentUser={currentUser}
                    allInterests={allInterests}
                    updateTemporaryInterest={updateTemporaryInterest}
                    removeTemporaryInterest={removeTemporaryInterest}
                  />
                )}
              </div>
            )}

            {/* ── Account Settings Tab ── */}
            {activeTab === "settings" && (
              <section className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-10">
                <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
                  <div>
                    <h3 className="text-2xl font-black text-foreground tracking-tight">Account Settings</h3>
                    <p className="text-sm text-muted-foreground mt-1">Manage your profile, language level, and availability.</p>
                  </div>
                  {!editingSettings ? (
                    <Button onClick={() => setEditingSettings(true)} variant="outline" className="font-bold">
                      Edit Settings
                    </Button>
                  ) : (
                    <div className="flex gap-3">
                      <Button variant="ghost" onClick={() => setEditingSettings(false)} className="font-bold">
                        Cancel
                      </Button>
                      <Button onClick={handleSaveSettings} className="font-bold">
                        <HugeiconsIcon icon={Tick01Icon} className="size-4 mr-2" />
                        Save Changes
                      </Button>
                    </div>
                  )}
                </div>

                <Card className="p-8 border-border shadow-sm space-y-10">
                  {/* Username */}
                  <div>
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3 block">Username</label>
                    {editingSettings ? (
                      <input
                        className="text-xl font-black bg-muted/50 border-2 border-transparent focus:border-primary/50 text-foreground px-4 py-3 w-full outline-none transition-all"
                        value={settingsForm.username}
                        onChange={(e) => setSettingsForm((prev) => ({ ...prev, username: e.target.value }))}
                      />
                    ) : (
                      <p className="text-xl font-black text-foreground">{displayName}</p>
                    )}
                  </div>

                  {/* CEFR Level */}
                  <div>
                    <div className="flex justify-between items-end mb-4">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Fluency Level</label>
                      <div className="bg-primary text-primary-foreground px-4 py-1.5 text-2xl font-black shadow-xl shadow-primary/20">
                        {editingSettings ? settingsForm.cefrLevel : cefrLevel}
                      </div>
                    </div>
                    {editingSettings && (
                      <div className="px-2">
                        <input
                          className="w-full h-3 bg-muted appearance-none cursor-pointer accent-primary"
                          max="5" min="0" step="1" type="range"
                          value={CEFR_LEVELS.findIndex((l) => l.id === settingsForm.cefrLevel)}
                          onChange={(e) => setSettingsForm((prev) => ({ ...prev, cefrLevel: CEFR_LEVELS[parseInt(e.target.value)].id }))}
                        />
                        <div className="flex justify-between mt-4">
                          {CEFR_LEVELS.map((level) => (
                            <div key={level.id} className="text-center group">
                              <span className="block text-[10px] font-black text-foreground uppercase tracking-widest">{level.id}</span>
                              <span className="text-[8px] text-muted-foreground font-bold uppercase tracking-tighter">{level.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Goals */}
                  <div>
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-6 block">Goals</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {GOALS.map((goal) => {
                        const isActive = editingSettings
                          ? settingsForm.goals.includes(goal.id)
                          : currentUser.goals.includes(goal.id);
                        return (
                          <button
                            key={goal.id}
                            onClick={() => editingSettings && handleGoalToggle(goal.id)}
                            disabled={!editingSettings}
                            className={cn(
                              "text-left p-5 border-2 transition-all flex items-center gap-5 group",
                              isActive ? "bg-primary border-primary shadow-lg shadow-primary/10 text-primary-foreground" : "border-border bg-background",
                              editingSettings && !isActive && "hover:border-primary/40 cursor-pointer",
                              !editingSettings && "cursor-default"
                            )}
                          >
                            <div className={cn("size-10 flex items-center justify-center shrink-0", isActive ? "text-primary bg-background shadow-sm" : "text-muted-foreground bg-muted")}>
                              <HugeiconsIcon icon={goal.icon} className="size-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-black text-sm uppercase tracking-tight leading-none">{goal.title}</h4>
                              <p className="text-[11px] mt-1.5 font-medium leading-relaxed opacity-60 truncate">{goal.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Native / Preferred Languages */}
                  <div>
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-6 block">Native / Preferred Languages</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                      {COMMON_LANGUAGES.map((lang) => {
                        const isActive = editingSettings
                          ? settingsForm.preferredLanguages.includes(lang.id)
                          : (currentUser.preferredLanguages || []).includes(lang.id);

                        return (
                          <button
                            key={lang.id}
                            disabled={!editingSettings}
                            onClick={() => {
                              if (!editingSettings) return;
                              setSettingsForm(prev => ({
                                ...prev,
                                preferredLanguages: prev.preferredLanguages.includes(lang.id)
                                  ? prev.preferredLanguages.filter(id => id !== lang.id)
                                  : [...prev.preferredLanguages, lang.id]
                              }));
                            }}
                            className={cn(
                              "flex flex-col items-center justify-center p-4 border-2 transition-all gap-2",
                              isActive
                                ? "border-primary bg-primary/5 text-primary"
                                : "border-border text-muted-foreground bg-background",
                              editingSettings && !isActive && "hover:border-primary/40 cursor-pointer",
                              !editingSettings && "cursor-default"
                            )}
                          >
                            <span className="text-2xl">{lang.flag}</span>
                            <span className="font-black text-[10px] uppercase tracking-tight">{lang.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Weekly Availability */}
                  <div>
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-6 block">Weekly Availability</label>
                    {editingSettings ? (
                      <WeeklyAvailabilityGrid
                        value={settingsForm.availability}
                        onChange={(availability) => setSettingsForm((prev) => ({ ...prev, availability }))}
                      />
                    ) : (
                      <WeeklyAvailabilityGrid
                        value={currentUser.weeklyAvailability || []}
                        onChange={() => { }} // Read-only when not editing
                      />
                    )}
                  </div>
                </Card>
              </section>
            )}

            {/* ── Buddy List Tab ── */}
            {activeTab === "buddies" && (
              <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                  <h3 className="text-2xl font-black text-foreground tracking-tight">Buddy List</h3>
                </div>
                <Card className="border-border overflow-hidden shadow-sm">
                  <CardContent className="p-8 text-center text-muted-foreground">
                    {currentUser.buddies.length === 0 ? (
                      <div className="py-12 space-y-4">
                        <HugeiconsIcon icon={UserGroupIcon} className="size-12 mx-auto text-muted-foreground/30" />
                        <p className="text-sm font-bold">No buddies yet</p>
                        <p className="text-xs text-muted-foreground">
                          Join sessions and connect with other learners to build your buddy list.
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm font-bold">{currentUser.buddies.length} buddies</p>
                    )}
                  </CardContent>
                </Card>
              </section>
            )}

            {/* ── Session History Tab ── */}
            {activeTab === "history" && (
              <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="mb-6">
                  <h3 className="text-2xl font-black text-foreground tracking-tight">Session History</h3>
                  <p className="text-sm text-muted-foreground mt-1">Your past conversation sessions.</p>
                </div>
                <Card className="border-border overflow-hidden shadow-sm">
                  <CardContent className="p-8 text-center">
                    <div className="py-12 space-y-4">
                      <HugeiconsIcon icon={Time02Icon} className="size-12 mx-auto text-muted-foreground/30" />
                      <p className="text-sm font-bold text-muted-foreground">Coming soon</p>
                      <p className="text-xs text-muted-foreground">
                        Your session history will appear here once you start joining sessions.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Interests Tab Component ──

interface InterestsTabProps {
  currentUser: {
    interests: Id<"interests">[];
  };
  allInterests: Array<{
    _id: Id<"interests">;
    name: string;
    description?: string;
    icon?: string;
  }>;
  togglePermanentInterest: (args: { interestId: Id<"interests"> }) => Promise<null>;
}

function InterestsTab({
  currentUser,
  allInterests,
  togglePermanentInterest,
}: InterestsTabProps) {
  const [search, setSearch] = useState("");

  const permanentInterests = allInterests.filter((i) =>
    currentUser.interests.includes(i._id)
  );

  const searchResults = search.trim() === ""
    ? []
    : allInterests.filter(
      (i) =>
        (i.name.toLowerCase().includes(search.toLowerCase()) ||
          i.description?.toLowerCase().includes(search.toLowerCase())) &&
        !currentUser.interests.includes(i._id)
    );

  return (
    <section className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-10">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h3 className="text-2xl font-black text-foreground tracking-tight">Permanent Interests</h3>
          <p className="text-sm text-muted-foreground mt-1">What you represent in the language club.</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="relative">
          <HugeiconsIcon icon={Search01Icon} className="absolute left-5 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
          <input
            className="w-full h-16 bg-background border-2 border-border focus:border-primary px-14 text-lg font-bold outline-none rounded-none transition-all shadow-sm"
            placeholder="Search interests to add to your profile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {searchResults.length > 0 && (
          <Card className="border-2 border-primary/20 bg-primary/5 p-6 animate-in slide-in-from-top-2 duration-300">
            <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-4">Found Interests</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {searchResults.map((interest) => (
                <button
                  key={interest._id}
                  onClick={() => {
                    togglePermanentInterest({ interestId: interest._id });
                    setSearch("");
                  }}
                  className="bg-white hover:bg-primary/10 border border-border hover:border-primary p-4 text-left transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{interest.icon || "📁"}</span>
                    <div>
                      <p className="font-bold text-sm leading-none">{interest.name}</p>
                      <p className="text-[10px] text-muted-foreground mt-1 truncate max-w-[120px]">{interest.description}</p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={Add01Icon} className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              ))}
            </div>
          </Card>
        )}

        <Card className="p-8 border-border">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Your Selection</h4>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-muted text-muted-foreground">{permanentInterests.length} TOTAL</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {permanentInterests.map((interest) => (
              <div
                key={interest._id}
                className="bg-primary/5 border-2 border-primary/20 p-5 flex flex-col gap-4 relative group hover:border-primary/40 transition-all"
              >
                <button
                  onClick={() => togglePermanentInterest({ interestId: interest._id })}
                  className="absolute top-3 right-3 text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <HugeiconsIcon icon={Tick01Icon} className="size-4 rotate-45" />
                </button>
                <span className="text-4xl">{interest.icon || "📁"}</span>
                <div>
                  <h5 className="font-black text-base uppercase tracking-tight">{interest.name}</h5>
                </div>
              </div>
            ))}
            {permanentInterests.length === 0 && (
              <div className="col-span-full py-12 text-center border-2 border-dashed border-border flex flex-col items-center gap-4">
                <HugeiconsIcon icon={Search01Icon} className="size-10 text-muted-foreground opacity-20" />
                <p className="text-sm font-bold text-muted-foreground">Search and add interests above</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </section>
  );
}

// ── Boosts Tab Component ──

interface BoostsTabProps {
  currentUser: {
    interests: Id<"interests">[];
    temporaryInterests?: Array<{ interestId: Id<"interests">; enabled: boolean }>;
  };
  allInterests: Array<{
    _id: Id<"interests">;
    name: string;
    description?: string;
    icon?: string;
  }>;
  updateTemporaryInterest: (args: { interestId: Id<"interests">; enabled: boolean }) => Promise<null>;
  removeTemporaryInterest: (args: { interestId: Id<"interests"> }) => Promise<null>;
}

function BoostsTab({
  currentUser,
  allInterests,
  updateTemporaryInterest,
  removeTemporaryInterest,
}: BoostsTabProps) {
  const [search, setSearch] = useState("");

  const activeBoosts = allInterests.filter(i =>
    currentUser.temporaryInterests?.find(t => t.interestId === i._id && t.enabled)
  );

  const suppressedInterests = allInterests.filter(i =>
    currentUser.temporaryInterests?.find(t => t.interestId === i._id && !t.enabled)
  );

  const filteredInterests = search.trim() === ""
    ? allInterests.slice(0, 24)
    : allInterests.filter(i =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.description?.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <section className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-10">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h3 className="text-2xl font-black text-foreground tracking-tight italic">Mission Boosts</h3>
          <p className="text-sm text-muted-foreground mt-1">Fine-tune matching for your next language mission.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="bg-emerald-500 text-white text-[9px] px-2 py-0.5 font-black flex items-center gap-1 shadow-sm">
            <HugeiconsIcon icon={Rocket01Icon} className="size-3 fill-white" />
            LIVE ADJUSTMENT
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Management */}
        <div className="space-y-6">
          <div className="relative">
            <HugeiconsIcon icon={Search01Icon} className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              className="w-full h-12 bg-muted/50 border border-border focus:border-primary pl-12 pr-4 text-sm font-bold outline-none transition-all"
              placeholder="Search to boost/suppress..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Card className="border-border overflow-hidden">
            <div className="divide-y divide-border">
              {filteredInterests.map(interest => {
                const temp = currentUser.temporaryInterests?.find(t => t.interestId === interest._id);
                const isBoosted = temp?.enabled === true;
                const isSuppressed = temp?.enabled === false;
                const isPermanent = currentUser.interests.includes(interest._id);

                return (
                  <div key={interest._id} className="p-4 flex items-center justify-between hover:bg-primary/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{interest.icon || "📁"}</span>
                      <div>
                        <p className="font-bold text-sm leading-none flex items-center gap-2">
                          {interest.name}
                          {isPermanent && <span className="text-[8px] px-1.5 py-0.5 bg-muted text-muted-foreground tracking-widest uppercase font-black">Permanent</span>}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => isBoosted ? removeTemporaryInterest({ interestId: interest._id }) : updateTemporaryInterest({ interestId: interest._id, enabled: true })}
                        className={cn(
                          "w-8 h-8 flex items-center justify-center transition-all",
                          isBoosted ? "bg-emerald-500 text-white shadow-lg shadow-emerald-200" : "bg-muted text-muted-foreground hover:bg-emerald-100 hover:text-emerald-600"
                        )}
                      >
                        <HugeiconsIcon icon={Rocket01Icon} className="size-3.5" />
                      </button>
                      <button
                        onClick={() => isSuppressed ? removeTemporaryInterest({ interestId: interest._id }) : updateTemporaryInterest({ interestId: interest._id, enabled: false })}
                        className={cn(
                          "w-8 h-8 flex items-center justify-center transition-all",
                          isSuppressed ? "bg-red-500 text-white shadow-lg shadow-red-200" : "bg-muted text-muted-foreground hover:bg-red-100 hover:text-red-600"
                        )}
                      >
                        <HugeiconsIcon icon={Tick01Icon} className="size-3.5 rotate-45" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right: Summary */}
        <div className="space-y-6">
          <div className="bg-muted p-6 space-y-8">
            <div>
              <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] mb-4">Priority Boosts</h4>
              <div className="flex flex-wrap gap-2">
                {activeBoosts.map(i => (
                  <div key={i._id} className="bg-white border border-emerald-200 px-3 py-1.5 flex items-center gap-2 shadow-sm text-sm font-bold animate-in fade-in scale-in-95 duration-200">
                    <span>{i.icon}</span> {i.name}
                    <button onClick={() => removeTemporaryInterest({ interestId: i._id })} className="ml-1 text-emerald-200 hover:text-red-500">
                      <HugeiconsIcon icon={Tick01Icon} className="size-3 rotate-45" />
                    </button>
                  </div>
                ))}
                {activeBoosts.length === 0 && <p className="text-xs text-muted-foreground italic">No interests boosted yet.</p>}
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em] mb-4">Suppressed Topics</h4>
              <div className="flex flex-wrap gap-2">
                {suppressedInterests.map(i => (
                  <div key={i._id} className="bg-white border border-red-200 px-3 py-1.5 flex items-center gap-2 shadow-sm text-sm font-bold animate-in fade-in scale-in-95 duration-200">
                    <span>{i.icon}</span> {i.name}
                    <button onClick={() => removeTemporaryInterest({ interestId: i._id })} className="ml-1 text-red-200 hover:text-red-500">
                      <HugeiconsIcon icon={Tick01Icon} className="size-3 rotate-45" />
                    </button>
                  </div>
                ))}
                {suppressedInterests.length === 0 && <p className="text-xs text-muted-foreground italic">Nothing suppressed.</p>}
              </div>
            </div>

            <div className="p-4 bg-white/50 border border-border flex items-start gap-3">
              <HugeiconsIcon icon={InformationCircleIcon} className="size-5 text-primary shrink-0" />
              <p className="text-[11px] text-muted-foreground leading-relaxed font-medium">
                Mission Boosts allow you to temporary adjust your matching profile. Boosted topics are <span className="text-emerald-600 font-bold">2x more likely</span> to appear in your mission cards, while suppressed topics are <span className="text-red-600 font-bold">hidden</span>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
