"use client";

import { useState, useMemo, Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PlannerMode } from "@/components/PlannerMode";
import { AdventurerMode } from "@/components/AdventurerMode";
import {
  Calendar01Icon,
  Note01Icon,
  Compass01Icon
} from "@hugeicons/core-free-icons";

function TimetablePageContent() {
  const [mode, setMode] = useState<"planner" | "adventurer">("planner");

  const events = useQuery(api.events.listUpcoming, { days: 14, includeRegistrationCount: true });
  const currentUser = useQuery(api.users.currentUser);
  
  // Memoize data to prevent unnecessary re-renders
  const memoizedEvents = useMemo(() => events || [], [events]);
  
  return (
    <div className="p-10 space-y-10 max-w-7xl mx-auto">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary text-primary-foreground flex items-center justify-center shadow-xl shadow-primary/10">
              <HugeiconsIcon icon={Calendar01Icon} className="size-6" />
            </div>
            <h1 className="text-4xl font-black text-foreground tracking-tight">Pulse Schedule</h1>
          </div>
          <p className="text-muted-foreground font-medium ml-1">Plan your week. Expand your horizons.</p>
        </div>

        <div className="flex bg-muted p-1.5 ring-1 ring-border">
          <button
            onClick={() => setMode("planner")}
            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold transition-all ${mode === "planner" ? "bg-card text-primary shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground"
              }`}
          >
            <HugeiconsIcon icon={Note01Icon} className="size-5" />
            Planner
          </button>
          <button
            onClick={() => setMode("adventurer")}
            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold transition-all ${mode === "adventurer" ? "bg-card text-primary shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground"
              }`}
          >
            <HugeiconsIcon icon={Compass01Icon} className="size-5" />
            Adventurer
          </button>
        </div>
      </div>

      {mode === "planner" ? (
        <PlannerMode
          isDataLoaded={!!memoizedEvents.length}
          events={memoizedEvents}
          currentUser={currentUser || undefined}
        />
      ) : (
        <AdventurerMode
          memoizedEvents={memoizedEvents}
        />
      )}
    </div>
  );
}

export default function TimetablePage() {
  return (
    <Suspense fallback={<div className="p-10">Loading...</div>}>
      <TimetablePageContent />
    </Suspense>
  );
}
