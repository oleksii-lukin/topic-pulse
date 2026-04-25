import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Doc } from "@/convex/_generated/dataModel";
import { HugeiconsIcon } from "@hugeicons/react";
import { Book02Icon } from "@hugeicons/core-free-icons";

interface VocabWordDialogProps {
  word: Doc<"vocabulary">;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  preferredLanguages?: string[];
}

export function VocabWordDialog({
  word,
  isOpen,
  onOpenChange,
  preferredLanguages = []
}: VocabWordDialogProps) {
  // Sort definitions to show preferred languages first
  const sortedDefinitions = [...word.definitions].sort((a, b) => {
    const aPref = preferredLanguages.includes(a.language) ? 1 : 0;
    const bPref = preferredLanguages.includes(b.language) ? 1 : 0;
    return bPref - aPref;
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-card border-border rounded-none p-0 overflow-hidden">
        <div className="bg-primary p-8 flex items-center gap-4">
          <div className="size-12 bg-primary-foreground flex items-center justify-center text-primary shadow-2xl">
            <HugeiconsIcon icon={Book02Icon} className="size-6" />
          </div>
          <div>
            <DialogTitle className="text-3xl font-black tracking-tighter uppercase text-primary-foreground leading-none">
              {word.word}
            </DialogTitle>
            <p className="text-[10px] font-black text-primary-foreground/60 uppercase tracking-[0.2em] mt-2">
              Full Definition Entry
            </p>
          </div>
        </div>

        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {sortedDefinitions.map((def, i) => {
            const isPreferred = preferredLanguages.includes(def.language);
            return (
              <div
                key={i}
                className={`space-y-4 p-6 border-l-4 ${isPreferred ? 'border-primary bg-primary/5' : 'border-border bg-muted/20'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className="rounded-none border-primary/30 text-primary text-[10px] font-black uppercase"
                  >
                    {def.language}
                  </Badge>
                  {isPreferred && (
                    <span className="text-[8px] font-black text-primary uppercase tracking-widest">
                      Your Preferred Language
                    </span>
                  )}
                </div>

                <p className="text-lg font-bold text-foreground leading-relaxed">
                  {def.text}
                </p>

                {def.examples.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                      Context Examples
                    </p>
                    <ul className="space-y-4">
                      {def.examples.map((ex: any, j: number) => (
                        <li key={j} className="pl-4 border-l border-border/50 py-0.5">
                          <p className="text-sm font-medium text-foreground italic leading-relaxed">
                            &ldquo;{ex.text}&rdquo;
                          </p>
                          {ex.translation && (
                            <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                              {ex.translation}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
