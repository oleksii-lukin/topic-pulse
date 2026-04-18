"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Sun01Icon,
  Sun03Icon,
  Moon02Icon,
  SleepingIcon,
  Tick01Icon,
} from "@hugeicons/core-free-icons";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

const TIME_SLOTS = [
  { id: "morning", label: "Morning", icon: Sun01Icon },
  { id: "afternoon", label: "Afternoon", icon: Sun03Icon },
  { id: "evening", label: "Evening", icon: Moon02Icon },
  { id: "late_night", label: "Late Night", icon: SleepingIcon },
] as const;

interface AvailabilitySlot {
  day: string;
  slots: string[];
}

interface WeeklyAvailabilityGridProps {
  value: AvailabilitySlot[];
  onChange: (value: AvailabilitySlot[]) => void;
}

export function WeeklyAvailabilityGrid({
  value,
  onChange,
}: WeeklyAvailabilityGridProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragMode, setDragMode] = useState<"add" | "remove">("add");

  const isSlotActive = useCallback(
    (day: string, slotId: string) => {
      const dayEntry = value.find((v) => v.day === day);
      return dayEntry?.slots.includes(slotId) ?? false;
    },
    [value]
  );

  const toggleSlot = useCallback(
    (day: string, slotId: string, forceMode?: "add" | "remove") => {
      const mode = forceMode ?? (isSlotActive(day, slotId) ? "remove" : "add");
      const updated = [...value];
      const dayIndex = updated.findIndex((v) => v.day === day);

      if (mode === "add") {
        if (dayIndex !== -1) {
          if (!updated[dayIndex].slots.includes(slotId)) {
            updated[dayIndex] = {
              ...updated[dayIndex],
              slots: [...updated[dayIndex].slots, slotId],
            };
          }
        } else {
          updated.push({ day, slots: [slotId] });
        }
      } else {
        if (dayIndex !== -1) {
          const filteredSlots = updated[dayIndex].slots.filter(
            (s) => s !== slotId
          );
          if (filteredSlots.length === 0) {
            updated.splice(dayIndex, 1);
          } else {
            updated[dayIndex] = { ...updated[dayIndex], slots: filteredSlots };
          }
        }
      }
      onChange(updated);
    },
    [value, onChange, isSlotActive]
  );

  const toggleRow = useCallback(
    (slotId: string) => {
      const allActive = DAYS.every((day) => isSlotActive(day, slotId));
      const mode = allActive ? "remove" : "add";
      for (const day of DAYS) {
        toggleSlot(day, slotId, mode);
      }
    },
    [isSlotActive, toggleSlot]
  );

  const toggleColumn = useCallback(
    (day: string) => {
      const allActive = TIME_SLOTS.every((slot) =>
        isSlotActive(day, slot.id)
      );
      const mode = allActive ? "remove" : "add";
      for (const slot of TIME_SLOTS) {
        toggleSlot(day, slot.id, mode);
      }
    },
    [isSlotActive, toggleSlot]
  );

  const handleMouseDown = (day: string, slotId: string) => {
    const active = isSlotActive(day, slotId);
    setDragMode(active ? "remove" : "add");
    setIsDragging(true);
    toggleSlot(day, slotId, active ? "remove" : "add");
  };

  const handleMouseEnter = (day: string, slotId: string) => {
    if (isDragging) {
      toggleSlot(day, slotId, dragMode);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      className="overflow-x-auto border border-border bg-background shadow-sm select-none"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="p-4 border-b border-border bg-muted/50" />
            {DAYS.map((day) => (
              <th
                key={day}
                className="p-4 border-b border-border min-w-[80px] group cursor-pointer hover:bg-primary/5 transition-colors"
                onClick={() => toggleColumn(day)}
              >
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                    {day}
                  </span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIME_SLOTS.map((slot) => (
            <tr
              key={slot.id}
              className="border-b border-border/50 last:border-none"
            >
              <td
                className="p-4 bg-muted/50 border-r border-border group cursor-pointer hover:bg-primary/5 transition-colors"
                onClick={() => toggleRow(slot.id)}
              >
                <div className="flex items-center gap-3">
                  <HugeiconsIcon
                    icon={slot.icon}
                    className="size-4 text-muted-foreground group-hover:text-primary transition-colors"
                  />
                  <span className="text-sm font-bold text-foreground/70">
                    {slot.label}
                  </span>
                </div>
              </td>
              {DAYS.map((day) => {
                const active = isSlotActive(day, slot.id);
                return (
                  <td key={day} className="p-1.5">
                    <div
                      className={cn(
                        "h-10 w-full cursor-pointer transition-all flex items-center justify-center",
                        active
                          ? "bg-primary/10 border-2 border-primary/40"
                          : "bg-muted hover:bg-primary/5"
                      )}
                      onMouseDown={() => handleMouseDown(day, slot.id)}
                      onMouseEnter={() => handleMouseEnter(day, slot.id)}
                    >
                      {active && (
                        <HugeiconsIcon
                          icon={Tick01Icon}
                          className="size-4 text-primary"
                        />
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
