"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserIcon,
  EarIcon,
  Timer01Icon,
  VideoOffIcon
} from "@hugeicons/core-free-icons";

export function SessionGuidelines() {
  const guidelines = [
    { icon: UserIcon, label: "Be Kind" },
    { icon: EarIcon, label: "Active Listening" },
    { icon: Timer01Icon, label: "Respect Time" },
    { icon: VideoOffIcon, label: "Optional Cam" },
  ];

  return (
    <section className="bg-muted/10 p-12 border border-border/50 text-center rounded-none relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 -mr-16 -mt-16 rotate-45" />

      <h2 className="text-[10px] font-black mb-12 uppercase tracking-[0.4em] text-muted-foreground/60">
        Session Guidelines
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
        {guidelines.map((g, i) => (
          <div key={i} className="space-y-5 group">
            <div className="w-20 h-20 bg-background border border-border flex items-center justify-center mx-auto group-hover:border-primary transition-all duration-300 shadow-none rounded-none rotate-3 group-hover:rotate-0">
              <HugeiconsIcon icon={g.icon} className="size-8 text-primary/80 group-hover:text-primary transition-colors" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] block text-foreground/80">
              {g.label}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-16 pt-8 border-t border-border/50">
        <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest leading-relaxed">
          Failure to comply with community standards <br /> may result in temporary suspension.
        </p>
      </div>
    </section>
  );
}
