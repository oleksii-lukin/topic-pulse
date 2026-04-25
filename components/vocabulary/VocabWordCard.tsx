"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { HugeiconsIcon } from "@hugeicons/react";
import { InformationCircleIcon, ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Doc } from "@/convex/_generated/dataModel";
import { VocabWordDialog } from "./VocabWordDialog";
import { cn } from "@/lib/utils";

interface VocabWordCardProps {
  word: Doc<"vocabulary"> & { isPrimary?: boolean };
  preferredLanguages?: string[];
}

export function VocabWordCard({ word, preferredLanguages = [] }: VocabWordCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Find the best definition (primary or matches preferred language)
  const bestDefinition = word.definitions.find(d => preferredLanguages.includes(d.language))
    || word.definitions[0];

  return (
    <>
      <Card className="rounded-none border-none shadow-none bg-card hover:bg-muted/50 transition-colors group cursor-default h-full flex flex-col">
        <CardContent className="p-8 space-y-4 flex-1 flex flex-col">
          <div className="flex justify-between items-start">
            <h4 className="text-xl font-black tracking-tight uppercase group-hover:text-primary transition-colors">
              {word.word}
            </h4>
            <button
              onClick={() => setIsDialogOpen(true)}
              className="p-1 text-muted-foreground hover:text-primary transition-colors"
              title="Full detailed information"
            >
              <HugeiconsIcon icon={InformationCircleIcon} className="size-5" />
            </button>
          </div>

          <div className="flex-1 space-y-4">
            <p className="text-sm font-medium text-muted-foreground leading-relaxed">
              {bestDefinition?.text}
            </p>

            {bestDefinition?.examples && bestDefinition.examples.length > 0 && (
              <div className="pt-2 border-t border-border/50">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:text-primary transition-colors mb-2"
                >
                  Examples
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    className={cn("size-3 transition-transform", isExpanded && "rotate-180")}
                  />
                </button>

                {isExpanded && (
                  <ul className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                    {bestDefinition.examples.map((ex: any, i: number) => (
                      <li key={i} className="border-l-2 border-primary/20 pl-3 py-0.5">
                        <p className="text-[11px] font-medium text-foreground italic leading-tight">
                          &ldquo;{ex.text}&rdquo;
                        </p>
                        {ex.translation && (
                          <p className="text-[10px] text-muted-foreground mt-1 leading-tight">
                            {ex.translation}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <VocabWordDialog
        word={word}
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        preferredLanguages={preferredLanguages}
      />
    </>
  );
}
