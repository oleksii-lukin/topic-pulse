"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Notification01Icon, Loading03Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { useQueue } from "@/hooks/useQueue";
import { useRegistration } from "@/hooks/useRegistration";
import { Id } from "@/convex/_generated/dataModel";

interface BottomBarProps {
  eventId: string;
  status: string;
  capacity?: number | null;
}

export function BottomBar({ eventId, status, capacity }: BottomBarProps) {
  const eventIdTyped = eventId as Id<"events">;
  const { inQueue, joining, handleJoin, handleLeave } = useQueue(
    status === "active" ? eventIdTyped : null
  );
  const { isRegistered, registrationCount, loading, handleRegister, handleWithdraw } = useRegistration(
    status === "upcoming" ? eventIdTyped : null
  );

  if (status === "completed") return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 p-6 md:p-8 bg-background/90 backdrop-blur-2xl border-t border-border/50 z-50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        {status === "upcoming" && (
          <div className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{registrationCount}</span> registered
            {capacity ? ` / ${capacity}` : ""}
          </div>
        )}
        {status === "active" && (
          <div className="hidden md:flex items-center gap-8">
            <div className="space-y-1">
              <p className="text-sm font-black tracking-tight text-foreground uppercase">
                Lobby Active
              </p>
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
                Join the queue to get matched
              </p>
            </div>
          </div>
        )}

        <div className="flex w-full md:w-auto gap-px bg-border border border-border shadow-2xl">
          {status === "upcoming" && (
            <Button
              onClick={isRegistered ? handleWithdraw : handleRegister}
              disabled={loading}
              className="flex-1 md:flex-none h-16 px-12 rounded-none bg-primary hover:bg-primary/90 text-primary-foreground font-black text-[10px] uppercase tracking-[0.2em] transition-all gap-3"
            >
              {loading ? (
                <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin" />
              ) : (
                <HugeiconsIcon icon={Notification01Icon} className="size-4" />
              )}
              {loading ? "" : isRegistered ? "Registered" : "Remind Me"}
            </Button>
          )}
          {status === "active" && (
            inQueue ? (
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
                disabled={joining}
                className="flex-1 md:flex-none h-16 px-12 rounded-none bg-primary hover:bg-primary/90 text-primary-foreground font-black text-[10px] uppercase tracking-[0.2em] transition-all gap-3"
              >
                {joining ? (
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
            )
          )}
        </div>
      </div>
    </div>
  );
}
