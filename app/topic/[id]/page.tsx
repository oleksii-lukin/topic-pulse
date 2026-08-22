"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// Topic Detail Components
import { TopicHeroSection } from "@/components/topic-detail/TopicHeroSection";
import { QuestionList } from "@/components/topic-detail/QuestionList";
import { VocabularyGrid } from "@/components/topic-detail/VocabularyGrid";
import { RelatedTopics } from "@/components/topic-detail/RelatedTopics";
import { TopicStats } from "@/components/topic-detail/TopicStats";
import { SessionHistory } from "@/components/topic-detail/SessionHistory";

export default function TopicDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const topicId = id as Id<"topics">;

  const topicData = useQuery(api.topics.getTopicDetail, { id: topicId });
  const currentUser = useQuery(api.users.currentUser);
  const preferredLanguages = currentUser?.preferredLanguages ?? [];

  if (topicData === undefined) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8 animate-pulse">
        <Skeleton className="h-[400px] w-full rounded-none" />
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <div className="lg:col-span-4 space-y-8">
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (topicData === null) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <HugeiconsIcon icon={InformationCircleIcon} className="size-12 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Topic Not Found</h1>
        <p className="text-muted-foreground">The topic you are looking for does not exist or has been removed.</p>
        <Link href="/topics">
          <Button variant="outline">Browse All Topics</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-32">
      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Link href="/topics" className="hover:text-foreground transition-colors">
            Topics
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium">{topicData.name}</span>
        </nav>
      </div>

      <TopicHeroSection
        topic={topicData as unknown as Doc<"topics">}
        interests={topicData.resolvedInterests as Doc<"interests">[]}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-12 gap-12">
          {/* Left Column: Topic Content */}
          <div className="lg:col-span-8 space-y-12">
            <QuestionList
              questions={topicData.questions}
              topicName={topicData.name}
            />

            <VocabularyGrid
              vocabulary={topicData.vocabulary}
              preferredLanguages={preferredLanguages}
            />

            <SessionHistory topicId={topicData._id} />
          </div>

          {/* Right Column: Topic Information */}
          <div className="lg:col-span-4 space-y-8">
            <TopicStats
              stats={topicData.stats as { totalInterestedUsers?: number; interestToInvolvementRate?: number; lastUpdated?: number } | undefined}
              usageCount={topicData.usageCount}
              sessionCount={topicData.sessionCount}
            />

            <RelatedTopics
              topics={topicData.resolvedRelatedTopics as Doc<"topics">[]}
            />

            {/* Quick Actions */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Quick Actions</h3>
              <div className="space-y-2">
                <Button className="w-full" size="lg">
                  Find Sessions Using This Topic
                </Button>
                <Button variant="outline" className="w-full">
                  Add to Interests
                </Button>
                <Button variant="ghost" className="w-full">
                  Share Topic
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
