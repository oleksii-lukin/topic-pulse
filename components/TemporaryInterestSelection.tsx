"use client";

import { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface TemporaryInterestSelectionProps {
  interest: {
    _id: Id<"interests">;
    name: string;
    description?: string;
    icon?: string;
  };
  temporaryInterests: Array<{
    interestId: Id<"interests">;
    enabled: boolean;
  }>;
  userPermanentInterests: Id<"interests">[];
  onToggle: (interestId: Id<"interests">, enabled: boolean) => void;
}

export function TemporaryInterestSelection({
  interest,
  temporaryInterests,
  userPermanentInterests,
  onToggle,
}: TemporaryInterestSelectionProps) {
  // Determine state of this interest
  const state = (() => {
    // Check if it's in temporary interests (highest priority)
    const isTemporaryEnabled = temporaryInterests.find(temp => temp.interestId === interest._id)?.enabled ?? false;
    const isTemporaryDisabled = temporaryInterests.find(temp => temp.interestId === interest._id)?.enabled === false;
    
    // Check if it's in permanent interests (default selected)
    const isPermanent = userPermanentInterests.includes(interest._id);

      return {
        isActive: isTemporaryEnabled || isPermanent,
        isTemporary: isTemporaryEnabled,
        isPermanent: isPermanent,
        isUndecided: !(isTemporaryEnabled || isTemporaryDisabled || isPermanent),
        isDisabled: isTemporaryDisabled,
      };
  })();

  
  return (
    <div
      title={interest.name || "Interest"}
      className={cn(
        "flex items-center gap-3 p-1 rounded-xl bg-white border border-slate-100 shadow-sm transition-all duration-200 hover:border-blue-200 hover:shadow-md cursor-default w-full max-w-[240px] lg:flex-1 shrink-0 relative",
        (state.isUndecided || state.isDisabled) && "opacity-60 border-slate-200",
        state.isPermanent && "bg-green-50",
        state.isActive && !state.isDisabled && "border-green-300",
      )}
    >
      <div className="absolute top-0.5 right-0.5 flex bg-slate-100 z-10">
        <Button
          size="xs"
          variant={state.isUndecided ? "outline" : state.isActive && !state.isDisabled ? "default" : "ghost"}
          onClick={() => onToggle(interest._id, true)}
          className={cn("w-6 h-6 p-0", state.isUndecided && "bg-slate-50")}
        >
          &#x2713;
        </Button>
        <Button
          size="xs"
          variant={state.isUndecided ? "outline" : !state.isActive ? "default" : "ghost"}
          onClick={() => onToggle(interest._id, false)}
          className={cn(
            "w-6 h-6 p-0",
            state.isUndecided && "bg-slate-50",
            state.isDisabled && "bg-red-100 text-red-600 hover:bg-red-200"
          )}
        >
          &#x2717;
        </Button>
      </div>
      <div className="relative hyphens-auto p-1">
        <div
          className="w-8 h-8 flex items-center justify-center rounded-xl bg-blue-50 text-blue-500 float-left mr-1"
          style={{ shapeOutside: "inset(0% round 0.75rem)" }}
        >
          <span className="text-[18px]">{interest.icon || "&#x1F4CC;"}</span>
        </div>
        <div className="text-sm font-bold text-slate-900 leading-tight truncate">
          {interest.name || "Interest"}
        </div>
        <div className="text-xs text-slate-500 leading-normal">
          {interest.description}
        </div>
        <div className="clear-both"></div>
      </div>
    </div>
  );
}
