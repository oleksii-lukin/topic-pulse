"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { BookOpenIcon, TargetIcon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";

interface EventDescriptionProps {
  event: {
    description: string;
  };
}

export function EventDescription({ event }: EventDescriptionProps) {
  return (
    <section className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-3xl font-black tracking-tighter uppercase">About This Event</h2>
        <p className="text-muted-foreground">
          Learn what to expect from this live conversation session
        </p>
      </div>

      <div className="grid gap-8">
        {/* Event Overview */}
        <div className="p-6 bg-card border border-border space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/10 flex items-center justify-center">
              <HugeiconsIcon icon={BookOpenIcon} className="size-4 text-primary" />
            </div>
            <h3 className="text-lg font-bold">Event Overview</h3>
          </div>
          
          <div className="space-y-3 text-sm">
            <p>
              This is a live, interactive conversation session designed to help you practice your English speaking skills 
              in a supportive, peer-to-peer environment. You&apos;ll be matched with 2-3 other learners at a similar 
              proficiency level for engaging discussions.
            </p>
            <p>
              The session focuses on real communication rather than structured lessons, allowing you to build 
              confidence, fluency, and natural conversation patterns through authentic interaction.
            </p>
          </div>
        </div>

        {/* Learning Objectives */}
        <div className="p-6 bg-card border border-border space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-500/10 flex items-center justify-center">
              <HugeiconsIcon icon={TargetIcon} className="size-4 text-green-500" />
            </div>
            <h3 className="text-lg font-bold">Learning Objectives</h3>
          </div>
          
          <div className="grid gap-3">
            <div className="flex items-start gap-3">
              <Badge variant="outline" className="mt-0.5 text-xs">Speaking</Badge>
              <p className="text-sm text-muted-foreground">
                Improve spontaneous speaking and reduce hesitation in real conversations
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Badge variant="outline" className="mt-0.5 text-xs">Listening</Badge>
              <p className="text-sm text-muted-foreground">
                Develop active listening skills and comprehension of different accents
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Badge variant="outline" className="mt-0.5 text-xs">Vocabulary</Badge>
              <p className="text-sm text-muted-foreground">
                Expand your vocabulary through natural context and peer discussion
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Badge variant="outline" className="mt-0.5 text-xs">Confidence</Badge>
              <p className="text-sm text-muted-foreground">
                Build conversational confidence in a supportive peer environment
              </p>
            </div>
          </div>
        </div>

        {/* What to Expect */}
        <div className="p-6 bg-card border border-border space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500/10 flex items-center justify-center">
              <HugeiconsIcon icon={BookOpenIcon} className="size-4 text-blue-500" />
            </div>
            <h3 className="text-lg font-bold">What to Expect</h3>
          </div>
          
          <div className="grid gap-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">1</span>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-1">Quick Icebreaker</h4>
                <p className="text-xs text-muted-foreground">
                  Start with simple introductions to get comfortable with your conversation partners
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">2</span>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-1">Topic Discussion</h4>
                <p className="text-xs text-muted-foreground">
                  Engage in guided conversation around the selected topic with provided questions
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">3</span>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-1">Free Conversation</h4>
                <p className="text-xs text-muted-foreground">
                  Natural discussion flow where you can explore related interests and share experiences
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">4</span>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-1">Feedback & Next Steps</h4>
                <p className="text-xs text-muted-foreground">
                  Share feedback and plan your next conversation session
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
