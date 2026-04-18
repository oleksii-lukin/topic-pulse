"use client";

import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon } from "@hugeicons/core-free-icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MOCK_AVATAR_URL } from "@/lib/constants";

export function ParticipantsPanel() {
  const participants = [
    { name: "Sarah", level: "C1", avatar: MOCK_AVATAR_URL, isFav: true },
    { name: "Mike", level: "B2", avatar: MOCK_AVATAR_URL },
    { name: "Leo", level: "B1", avatar: MOCK_AVATAR_URL },
    { name: "Elena", level: "C1", avatar: MOCK_AVATAR_URL, isFav: true },
    { name: "Yuki", level: "B2", avatar: MOCK_AVATAR_URL },
  ];

  return (
    <Card className="rounded-none border-border/50 shadow-none bg-muted/20">
      <CardHeader className="p-10 pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl font-black tracking-tighter uppercase font-mono">
            Participants (24)
          </CardTitle>
          <Badge variant="default" className="rounded-none bg-primary text-[10px] font-black uppercase tracking-widest">
            3 slots left
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-10 pt-4 space-y-12">
        {/* Level Distribution */}
        <div className="space-y-4">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
            <span>Level Mix</span>
            <span className="text-foreground">B1 - C1</span>
          </div>
          <div className="h-2 flex bg-muted border border-border rounded-none overflow-hidden">
            <div className="bg-primary/40 w-[20%]" title="5 Users (B1)"></div>
            <div className="bg-primary/70 w-[50%]" title="12 Users (B2)"></div>
            <div className="bg-primary w-[30%]" title="7 Users (C1)"></div>
          </div>
          <div className="flex justify-between text-[9px] font-black font-mono">
            <span className="opacity-40">20%</span>
            <span className="opacity-70">50%</span>
            <span className="opacity-100">30%</span>
          </div>
        </div>

        {/* Avatars */}
        <div className="grid grid-cols-5 gap-4">
          {participants.map((p, i) => (
            <div key={i} className="relative group cursor-pointer aspect-square">
              <div className="w-full h-full border border-border group-hover:border-primary transition-colors overflow-hidden relative">
                <Image alt={p.name} src={p.avatar} fill className="object-cover grayscale hover:grayscale-0 transition-all duration-500" />
                <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors" />
              </div>
              {p.isFav && (
                <div className="absolute -top-2 -right-2 size-5 bg-rose-600 flex items-center justify-center text-white border border-background z-10 shadow-xl">
                  <HugeiconsIcon icon={FavouriteIcon} className="size-2.5 fill-white" />
                </div>
              )}
              <div className="absolute bottom-0 right-0 px-1 bg-black text-[8px] text-white font-black z-10">
                {p.level}
              </div>
            </div>
          ))}
          <div className="aspect-square border border-dashed border-border flex items-center justify-center text-xs font-black text-muted-foreground hover:bg-muted hover:text-foreground hover:border-solid transition-all cursor-pointer">
            +18
          </div>
        </div>

        <button className="w-full py-4 bg-foreground text-background hover:bg-primary hover:text-primary-foreground transition-all text-[10px] font-black uppercase tracking-[0.3em] rounded-none">
          View All Active
        </button>
      </CardContent>
    </Card>
  );
}
