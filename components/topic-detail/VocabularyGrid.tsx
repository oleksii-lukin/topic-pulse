"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Book02Icon } from "@hugeicons/core-free-icons";
import { Doc } from "@/convex/_generated/dataModel";
import { VocabWordCard } from "@/components/vocabulary/VocabWordCard";

interface VocabularyGridProps {
  vocabulary: (Doc<"vocabulary"> & { isPrimary: boolean })[];
  preferredLanguages?: string[];
}

export function VocabularyGrid({ vocabulary, preferredLanguages = [] }: VocabularyGridProps) {
  return (
    <section className="space-y-10">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="size-10 bg-primary flex items-center justify-center text-primary-foreground">
            <HugeiconsIcon icon={Book02Icon} className="size-5" />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tighter uppercase">Key Vocabulary</h2>
            <p className="text-sm text-muted-foreground">Essential terms for mastering this topic</p>
          </div>
        </div>
      </div>

      {vocabulary.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border">
          {vocabulary.map((word, i) => (
            <VocabWordCard
              key={word._id}
              word={word}
              preferredLanguages={preferredLanguages}
            />
          ))}
        </div>
      ) : (
        <div className="p-12 bg-muted/30 border border-border flex flex-col items-center gap-4">
          <HugeiconsIcon icon={Book02Icon} className="size-10 text-muted-foreground opacity-20" />
          <p className="text-sm text-muted-foreground text-center max-w-sm">
            Vocabulary is coming soon from our AI dictionary. Essential terms will appear here to help you master this topic.
          </p>
        </div>
      )}
    </section>
  );
}
