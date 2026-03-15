"use client";

import { use, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserRemove01Icon,
  CheckmarkCircle01Icon,
  TaskDone01Icon,
  FavouriteIcon,
  FlashIcon,
  Logout01Icon,
  Mic01Icon,
  PencilEdit02Icon,
  ChartBarLineIcon,
  Analytics01Icon,
  Menu01Icon
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MOCK_PARTICIPANTS } from "@/lib/constants";

export default function FeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [ratings, setRatings] = useState<Record<string, string>>({});
  const [levels, setLevels] = useState<Record<string, string>>({});

  const partners = MOCK_PARTICIPANTS.filter((p) => !p.isSelf);

  return (
    <div className="min-h-screen flex flex-col bg-muted/30 font-sans antialiased text-foreground">

      <main className="grow max-w-7xl mx-auto w-full px-6 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Main Content: Ratings */}
          <div className="grow lg:w-2/3">
            <div className="mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                <HugeiconsIcon icon={CheckmarkCircle01Icon} className="size-3" />
                SESSION WRAP-UP
              </div>
              <h2 className="text-4xl font-black text-foreground tracking-tight leading-none mb-4">Rate your partners</h2>
              <p className="text-muted-foreground text-lg font-medium">Your feedback helps our AI match you with compatible conversationalists.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {partners.map((partner) => (
                <div key={partner.name} className="bg-background border border-border p-8 shadow-sm flex flex-col rounded-none">
                  <div className="flex flex-col items-center mb-8">
                    <div className="relative mb-4">
                      <div className="w-28 h-28 border-4 border-muted shadow-sm overflow-hidden rounded-none">
                        <Image src={partner.avatar} alt={partner.name} width={112} height={112} className="w-full h-full object-cover" />
                      </div>
                      <span className="absolute bottom-1 right-1 w-6 h-6 bg-primary border-2 border-background rounded-none"></span>
                    </div>
                    <h3 className="font-black text-foreground text-xl">{partner.name}</h3>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Language Partner</p>
                  </div>

                  <div className="mt-auto space-y-8">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground mb-4 text-center">Connection Rating</p>
                      <div className="flex justify-between gap-3">
                        <button
                          onClick={() => setRatings(prev => ({ ...prev, [partner.name]: 'blacklist' }))}
                          className={cn(
                            "flex-1 py-4 border flex flex-col items-center transition-all group rounded-none",
                            ratings[partner.name] === 'blacklist'
                              ? "bg-destructive/10 border-destructive text-destructive"
                              : "border-border hover:bg-destructive/10 hover:border-destructive/20"
                          )}
                        >
                          <HugeiconsIcon icon={UserRemove01Icon} className={cn("size-5 mb-1.5", ratings[partner.name] === 'blacklist' ? "text-destructive" : "text-muted-foreground group-hover:text-destructive")} />
                          <span className="text-[10px] font-black uppercase">Blacklist</span>
                        </button>
                        <button
                          onClick={() => setRatings(prev => ({ ...prev, [partner.name]: 'neutral' }))}
                          className={cn(
                            "flex-1 py-4 border flex flex-col items-center transition-all group rounded-none",
                            ratings[partner.name] === 'neutral'
                              ? "bg-muted border-foreground/30 text-foreground"
                              : "border-border hover:bg-muted hover:border-foreground/20"
                          )}
                        >
                          <HugeiconsIcon icon={Menu01Icon} className={cn("size-5 mb-1.5", ratings[partner.name] === 'neutral' ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")} />
                          <span className="text-[10px] font-black uppercase">Neutral</span>
                        </button>
                        <button
                          onClick={() => setRatings(prev => ({ ...prev, [partner.name]: 'buddy' }))}
                          className={cn(
                            "flex-1 py-4 border flex flex-col items-center transition-all group shadow-sm rounded-none",
                            ratings[partner.name] === 'buddy'
                              ? "bg-primary/10 border-primary text-primary"
                              : "border-border hover:bg-primary/10 hover:border-primary/20"
                          )}
                        >
                          <HugeiconsIcon icon={FavouriteIcon} className={cn("size-5 mb-1.5", ratings[partner.name] === 'buddy' ? "text-primary" : "text-muted-foreground group-hover:text-primary")} />
                          <span className="text-[10px] font-black uppercase">Add Buddy</span>
                        </button>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground mb-4 text-center">Relative English Level</p>
                      <div className="flex bg-muted p-1.5 rounded-none">
                        {['Worse', 'Same', 'Better'].map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => setLevels(prev => ({ ...prev, [partner.name]: lvl }))}
                            className={cn(
                              "flex-1 py-2 text-[10px] font-black uppercase transition-all rounded-none",
                              levels[partner.name] === lvl
                                ? "bg-background text-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar: AI Insights */}
          <div className="lg:w-1/3 space-y-6">
            <div className="bg-background border border-border p-8 shadow-sm rounded-none">
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 flex items-center justify-center text-primary rounded-none">
                    <HugeiconsIcon icon={TaskDone01Icon} className="size-6" />
                  </div>
                  <h2 className="text-2xl font-black text-foreground tracking-tight">AI Insights</h2>
                </div>
                <span className="text-[10px] font-black text-primary bg-primary/10 px-2.5 py-1 uppercase tracking-widest rounded-none">Recap</span>
              </div>

              <div className="space-y-10">
                <div>
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4">Discussion Summary</h3>
                  <div className="relative pl-6 border-l-2 border-primary/20">
                    <div className="absolute top-0 -left-1 text-4xl text-primary/20 font-serif leading-none select-none opacity-50">"</div>
                    <p className="text-muted-foreground text-sm leading-relaxed font-medium">
                      The group explored the ethical implications of AI-generated voices in anime, focusing on artist rights versus creative freedom. Elena provided deep cultural context while Marcus offered a technical perspective.
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4">Key Vocabulary Learned</h3>
                  <div className="flex flex-wrap gap-2">
                    {['Nuance', 'Intellectual Property', 'Skepticism', 'Synthesis'].map((word) => (
                      <span key={word} className="px-3.5 py-2 bg-muted text-foreground text-xs font-bold border border-border flex items-center gap-2 rounded-none">
                        <span className="w-1.5 h-1.5 bg-primary/40"></span>
                        {word}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4">Recommended Next Steps</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-4 p-4 border border-border hover:bg-muted cursor-pointer transition-all group rounded-none">
                      <div className="w-12 h-12 bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors rounded-none">
                        <HugeiconsIcon icon={PencilEdit02Icon} className="size-6" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-foreground tracking-tight">Advanced Ethics Idioms</p>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Perfect for your next pulse</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-background p-6 border border-border shadow-sm rounded-none">
                <div className="flex justify-between items-start mb-3">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Speaking Time</p>
                  <HugeiconsIcon icon={Mic01Icon} className="size-4 text-muted-foreground/30" />
                </div>
                <p className="text-4xl font-black text-foreground tracking-tight">7:42</p>
                <p className="text-[10px] text-primary font-bold mt-2 uppercase tracking-widest flex items-center gap-1">
                  <HugeiconsIcon icon={ChartBarLineIcon} className="size-3" /> +12% avg
                </p>
              </div>
              <div className="bg-background p-6 border border-border shadow-sm rounded-none">
                <div className="flex justify-between items-start mb-3">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Fluency Score</p>
                  <HugeiconsIcon icon={Analytics01Icon} className="size-4 text-muted-foreground/30" />
                </div>
                <p className="text-4xl font-black text-foreground tracking-tight">8.4</p>
                <p className="text-[10px] text-primary font-bold mt-2 uppercase tracking-widest">Top 5% today</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Actions */}
      <footer className="sticky bottom-0 bg-background border-t border-border p-8 flex justify-center items-center shadow-[0_-10px_30px_rgba(0,0,0,0.04)] z-50">
        <div className="max-w-7xl w-full flex flex-col sm:flex-row justify-between items-center gap-6 px-4">
          <Link href="/dashboard" className="text-muted-foreground hover:text-foreground font-black text-xs uppercase tracking-[0.2em] flex items-center gap-3 group transition-all">
            <HugeiconsIcon icon={Logout01Icon} className="size-5 group-hover:-translate-x-1 transition-transform" />
            Exit to Dashboard
          </Link>

          <div className="flex items-center gap-10">
            <div className="hidden lg:block text-right">
              <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.25em] mb-1.5">Next Live Pulse</p>
              <div className="flex items-center gap-2 justify-end">
                <span className="w-2 h-2 bg-primary animate-pulse rounded-none"></span>
                <p className="text-sm font-black text-foreground tracking-tight">Modern Architecture in 4:12</p>
              </div>
            </div>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-10 py-7 font-black text-lg shadow-2xl shadow-primary/10 flex items-center gap-4 transition-all hover:scale-[1.02] active:scale-95 rounded-none border-none">
              Find Next Pulse
              <HugeiconsIcon icon={FlashIcon} className="size-6 text-primary-foreground/70" />
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
