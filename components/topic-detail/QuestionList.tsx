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
  CardContent
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface QuestionListProps {
  questions: string[];
  topicName: string;
}

export function QuestionList({ questions, topicName }: QuestionListProps) {
  // Categorize questions by type (you can enhance this with actual categorization)
  const icebreakerQuestions = questions.slice(0, 2);
  const mainQuestions = questions.slice(2, 5);
  const freeTalkQuestions = questions.slice(5, 8);

  // Fallback questions if none provided
  const defaultIcebreaker = [
    "What was your first impression when you heard about this topic?",
    "How did you become interested in this area?"
  ];

  const defaultMain = [
    "What do you think is the most important aspect of this topic?",
    "How do you see this evolving in the next 5 years?",
    "What is the biggest challenge we face in this area currently?"
  ];

  const defaultFreeTalk = [
    "If you could change one thing about this topic, what would it be?",
    "What personal experiences have shaped your view on this?",
    "How would you explain this to someone completely new to it?"
  ];

  return (
    <section className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-border pb-8">
        <div className="space-y-2">
          <Badge variant="secondary" className="rounded-none bg-primary/10 text-primary border-none text-[10px] font-black uppercase tracking-widest">
            Discussion Guide
          </Badge>
          <h2 className="text-4xl font-black flex items-center gap-4 tracking-tighter uppercase">
            Conversation Questions
          </h2>
          <p className="text-muted-foreground max-w-2xl">
            Structured questions designed to facilitate engaging discussions about {topicName}. 
            Use these as starting points or inspiration for deeper conversations.
          </p>
        </div>
      </div>

      <Tabs defaultValue="icebreaker" className="w-full">
        <TabsList className="bg-muted/50 p-1 rounded-none border border-border h-auto w-full md:w-auto">
          <TabsTrigger value="icebreaker" className="rounded-none px-6 py-2.5 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Ice Breaker
          </TabsTrigger>
          <TabsTrigger value="main" className="rounded-none px-6 py-2.5 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Main Topic
          </TabsTrigger>
          <TabsTrigger value="free" className="rounded-none px-6 py-2.5 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Free Talk
          </TabsTrigger>
        </TabsList>

        <TabsContent value="icebreaker" className="mt-8">
          <div className="grid gap-6">
            {(icebreakerQuestions.length > 0 ? icebreakerQuestions : defaultIcebreaker).map((q, i) => (
              <QuestionCard key={`ice-${i}`} question={q} category="Ice Breaker" index={i + 1} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="main" className="mt-8">
          <div className="grid gap-6">
            {(mainQuestions.length > 0 ? mainQuestions : defaultMain).map((q, i) => (
              <QuestionCard key={`main-${i}`} question={q} category="Main Discussion" index={i + 1} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="free" className="mt-8">
          <div className="grid gap-6">
            {(freeTalkQuestions.length > 0 ? freeTalkQuestions : defaultFreeTalk).map((q, i) => (
              <QuestionCard key={`free-${i}`} question={q} category="Free Talk" index={i + 1} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}

interface QuestionCardProps {
  question: string;
  category: string;
  index: number;
}

function QuestionCard({ question, category, index }: QuestionCardProps) {
  return (
    <Card className="group relative rounded-none border-border/50 hover:border-primary transition-all duration-300 shadow-none bg-card/50">
      <CardContent className="p-10 flex gap-8 items-start">
        <div className="text-4xl font-black text-muted-foreground/20 italic select-none">
          0{index}
        </div>
        <div className="space-y-4 pt-1 flex-1">
          <Badge variant="outline" className="rounded-none border-primary/20 text-primary/60 text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0">
            {category}
          </Badge>
          <p className="text-2xl font-black leading-tight tracking-tight text-foreground">
            {question}
          </p>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <HugeiconsIcon icon={BubbleChatIcon} className="size-4" />
          <span className="text-xs">Discussion starter</span>
        </div>
      </CardContent>
    </Card>
  );
}
