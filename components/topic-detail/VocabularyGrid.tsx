"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Book02Icon } from "@hugeicons/core-free-icons";
import {
  Card,
  CardContent
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface VocabularyGridProps {
  vocabulary: Array<{
    term: string;
    definition?: string;
    cefrLevel?: string;
  }>;
}

export function VocabularyGrid({ vocabulary }: VocabularyGridProps) {
  // Use mock data if empty
  const items = vocabulary.length > 0 ? vocabulary : [
    { term: "Nuance", definition: "A very slight difference in appearance, meaning, or sound.", cefrLevel: "C2" },
    { term: "Perspective", definition: "A particular attitude toward or way of regarding something.", cefrLevel: "B2" },
    { term: "Implication", definition: "The conclusion that can be drawn from something although not explicitly stated.", cefrLevel: "C1" },
    { term: "Authenticity", definition: "The quality of being authentic or genuine.", cefrLevel: "C2" },
    { term: "Context", definition: "The circumstances that form the setting for an event, statement, or idea.", cefrLevel: "B1" },
    { term: "Synthesis", definition: "The combination of ideas to form a theory or system.", cefrLevel: "C1" }
  ];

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

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border">
        {items.map((item, i) => (
          <Card
            key={i}
            className="rounded-none border-none shadow-none bg-card hover:bg-muted/50 transition-colors group cursor-default"
          >
            <CardContent className="p-8 space-y-4">
              <div className="flex justify-between items-start">
                <h4 className="text-xl font-black tracking-tight uppercase group-hover:text-primary transition-colors">
                  {item.term}
                </h4>
                {item.cefrLevel && (
                  <Badge variant="outline" className="rounded-none border-primary/30 text-primary text-[8px] font-black">
                    {item.cefrLevel}
                  </Badge>
                )}
              </div>
              <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                {item.definition || "Definition coming soon from our AI dictionary."}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {vocabulary.length === 0 && (
        <div className="mt-8 p-6 bg-muted/30 border border-border rounded-none">
          <p className="text-sm text-muted-foreground text-center">
            This vocabulary is generated from our AI system. Real topic-specific vocabulary will appear here once topics are fully configured.
          </p>
        </div>
      )}
    </section>
  );
}
