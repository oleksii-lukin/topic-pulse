"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { BubbleChatIcon } from "@hugeicons/core-free-icons";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface QuestionListProps {
  questions: string[];
}

export function QuestionList({ questions }: QuestionListProps) {
  // If no questions from DB, use placeholders
  const displayQuestions = questions.length > 0 ? questions : [
    "What was your first impression when you heard our topic today?",
    "How do you see this evolving in the next 5 years?",
    "What is the biggest challenge we face in this area currently?"
  ];

  return (
    <section className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-border pb-8">
        <div className="space-y-2">
          <Badge variant="secondary" className="rounded-none bg-primary/10 text-primary border-none text-[10px] font-black uppercase tracking-widest">
            Learning Path
          </Badge>
          <h2 className="text-4xl font-black flex items-center gap-4 tracking-tighter uppercase">
            Discussion Points
          </h2>
        </div>

        <Tabs defaultValue="main" className="w-full md:w-auto">
          <TabsList className="bg-muted/50 p-1 rounded-none border border-border h-auto">
            <TabsTrigger value="ice" className="rounded-none px-6 py-2.5 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Ice Breaking
            </TabsTrigger>
            <TabsTrigger value="main" className="rounded-none px-6 py-2.5 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Main Topic
            </TabsTrigger>
            <TabsTrigger value="free" className="rounded-none px-6 py-2.5 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Free Talk
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-6">
        {displayQuestions.map((q, i) => (
          <Card
            key={i}
            className="group relative rounded-none border-border/50 hover:border-primary transition-all duration-300 shadow-none bg-card/50"
          >
            <CardContent className="p-10 flex gap-8 items-start">
              <div className="text-4xl font-black text-muted-foreground/20 italic select-none">
                0{i + 1}
              </div>
              <div className="space-y-4 pt-1">
                <Badge variant="outline" className="rounded-none border-primary/20 text-primary/60 text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0">
                  Critical Thinking
                </Badge>
                <p className="text-2xl font-black leading-tight tracking-tight text-foreground">
                  {q}
                </p>
              </div>
            </CardContent>

            {i === 2 && (
              <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-help">
                <Badge variant="default" className="rounded-none bg-primary px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em]">
                  Unlock in Pro Mode
                </Badge>
              </div>
            )}
          </Card>
        ))}
      </div>
    </section>
  );
}
