"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { AnalyticsUpIcon } from "@hugeicons/core-free-icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Doc, Id } from "@/convex/_generated/dataModel";

interface ModifierTimelineProps {
  currentModifier?: Doc<"topics">;
  eventId: Id<"events">;
}

export function ModifierTimeline({ currentModifier, eventId }: ModifierTimelineProps) {
  const history = [
    {
      label: "Current Pulse",
      name: currentModifier?.name || "Tech Optimist Mode",
      desc: "Focus on solutions rather than problems. Vocabulary complexity +20%.",
      time: "Now",
      isActive: true
    },
    {
      label: "2 Hours Ago",
      name: "Critical Analysis",
      desc: "Deep dive into corporate accountability and policy gaps.",
      isActive: false
    },
    {
      label: "Yesterday",
      name: "Historical Context",
      desc: "Comparing industrial revolution impacts to modern AI.",
      isActive: false
    },
  ];

  return (
    <Card className="rounded-none border-border/50 shadow-none bg-background overflow-hidden relative">
      <CardHeader className="p-10 pb-4">
        <div className="flex items-center gap-4">
          <div className="size-10 bg-primary/10 flex items-center justify-center border border-primary/20">
            <HugeiconsIcon icon={AnalyticsUpIcon} className="size-5 text-primary animate-pulse" />
          </div>
          <CardTitle className="text-xl font-black tracking-tighter uppercase">
            Pulse History
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="p-10 pt-4 pb-12 space-y-10 relative before:absolute before:left-14 before:top-8 before:bottom-12 before:w-px before:bg-border before:border-dashed">
        {history.map((item, i) => (
          <div key={i} className={cn("relative pl-12 transition-all duration-500", !item.isActive && "opacity-30")}>
            <div className={cn(
              "absolute left-2.5 top-2.5 size-3 border-2 border-background z-10 transition-all",
              item.isActive ? "bg-primary ring-4 ring-primary/20" : "bg-muted"
            )} />

            <div className={cn(
              "p-6 border transition-all rounded-none",
              item.isActive ? "bg-primary/5 border-primary/20" : "bg-transparent border-transparent"
            )}>
              <div className="flex justify-between items-start mb-2">
                <Badge variant={item.isActive ? "default" : "outline"} className="rounded-none text-[8px] font-black uppercase tracking-widest px-2 py-0">
                  {item.label}
                </Badge>
              </div>
              <h4 className="font-black text-foreground text-sm uppercase tracking-tight">{item.name}</h4>
              <p className="text-[11px] font-medium text-muted-foreground mt-2 leading-relaxed italic">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
