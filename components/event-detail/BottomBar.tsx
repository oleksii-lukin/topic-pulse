"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Notification01Icon, Loading03Icon } from "@hugeicons/core-free-icons";
import { MOCK_AVATAR_URL } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useQueue } from "@/hooks/useQueue";
import { Id } from "@/convex/_generated/dataModel";

interface BottomBarProps {
  eventId: string;
}

export function BottomBar({ eventId }: BottomBarProps) {
  const { inQueue, joining, handleJoin, handleLeave } = useQueue(eventId as Id<"events">);
  const isLoading = joining || inQueue;

  return (
    <div className="fixed bottom-0 left-0 right-0 p-6 md:p-8 bg-background/90 backdrop-blur-2xl border-t border-border/50 z-50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="hidden md:flex items-center gap-8">
          <div className="flex -space-x-4">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="w-12 h-12 border-2 border-background overflow-hidden shadow-2xl bg-muted rounded-none">
                <Image alt="user" src={MOCK_AVATAR_URL} width={48} height={48} className="object-cover grayscale" />
              </div>
            ))}
          </div>
          <div className="space-y-1">
            <p className="text-sm font-black tracking-tight text-foreground uppercase">
              Lobby Active
            </p>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
              <span className="text-primary font-black">Sarah</span> and 23 others are waiting
            </p>
          </div>
        </div>

        <div className="flex w-full md:w-auto gap-px bg-border border border-border shadow-2xl">
          <Button
            variant="ghost"
            className="flex-1 md:flex-none h-16 px-10 rounded-none bg-card hover:bg-muted text-[10px] font-black uppercase tracking-[0.2em] transition-all gap-3 border-r border-border"
          >
            <HugeiconsIcon icon={Notification01Icon} className="size-4" />
            Remind Me
          </Button>
          {inQueue ? (
            <Button
              onClick={handleLeave}
              className="flex-1 md:flex-none h-16 px-12 rounded-none bg-red-500/20 hover:bg-red-500/30 text-red-400 font-black text-[10px] uppercase tracking-[0.2em] transition-all gap-3"
            >
              <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
              In Queue...
            </Button>
          ) : (
            <Button
              onClick={handleJoin}
              disabled={isLoading}
              className="flex-1 md:flex-none h-16 px-12 rounded-none bg-primary hover:bg-primary/90 text-primary-foreground font-black text-[10px] uppercase tracking-[0.2em] transition-all gap-3"
            >
              {isLoading ? (
                <>
                  <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  Join Session Now
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
