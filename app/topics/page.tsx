"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { 
  Book02Icon, 
  SearchIcon, 
  FilterIcon,
  UserGroupIcon,
  Clock01Icon,
  ChartUpIcon
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Doc } from "@/convex/_generated/dataModel";

export default function TopicsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInterest, setSelectedInterest] = useState<string | null>(null);
  
  const topics = useQuery(api.topics.list, { 
    limit: 50,
    activeOnly: true 
  });
  
  const interests = useQuery(api.interests.list);

  if (topics === undefined || interests === undefined) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
        <div className="space-y-4">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-6 w-96" />
        </div>
        <div className="grid gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // Filter topics based on search and interest
  const filteredTopics = topics.filter(topic => {
    const matchesSearch = searchQuery === "" || 
      topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesInterest = !selectedInterest ||
      topic.interestIds.some(interestId => 
        interests.find(i => i._id === interestId)?.name === selectedInterest
      );
    
    return matchesSearch && matchesInterest;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-slate-950 text-white py-16 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-8">
            <div>
              <h1 className="text-5xl font-black leading-tight tracking-tight mb-4">
                Explore Topics
              </h1>
              <p className="text-xl text-slate-400 max-w-3xl">
                Discover conversation topics designed to help you practice English with peers. 
                Each topic includes vocabulary, questions, and learning objectives.
              </p>
            </div>
            
            {/* Search and Filter */}
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <HugeiconsIcon icon={SearchIcon} className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400"
                />
              </div>
              
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={selectedInterest === null ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedInterest(null)}
                  className="bg-white/10 border-white/20 hover:bg-white/20"
                >
                  All Topics
                </Button>
                {interests.slice(0, 8).map((interest) => (
                  <Button
                    key={interest._id}
                    variant={selectedInterest === interest.name ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedInterest(interest.name)}
                    className="bg-white/10 border-white/20 hover:bg-white/20"
                  >
                    {interest.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Topics Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          {/* Results Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">
                {filteredTopics.length} Topics Available
              </h2>
              <p className="text-muted-foreground">
                {selectedInterest && `Filtered by ${selectedInterest} • `}
                {searchQuery && `Searching for "${searchQuery}" • `}
                Click any topic to view details and join sessions
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <HugeiconsIcon icon={FilterIcon} className="size-4 mr-2" />
                Filters
              </Button>
            </div>
          </div>

          {/* Topics List */}
          <div className="grid gap-6">
            {filteredTopics.map((topic) => (
              <TopicCard key={topic._id} topic={topic} interests={interests} />
            ))}
          </div>

          {filteredTopics.length === 0 && (
            <div className="text-center py-12">
              <HugeiconsIcon icon={Book02Icon} className="size-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Topics Found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your search or filters to find more topics.
              </p>
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchQuery("");
                  setSelectedInterest(null);
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface TopicCardProps {
  topic: Doc<"topics">;
  interests: Doc<"interests">[];
}

function TopicCard({ topic, interests }: TopicCardProps) {
  const topicInterests = interests.filter(interest => 
    topic.interestIds.includes(interest._id)
  );

  return (
    <div className="p-6 bg-card border border-border hover:border-primary/50 transition-all duration-200 group">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-4 mb-3">
            {topicInterests.map((interest) => (
              <Badge key={interest._id} variant="secondary" className="text-[8px]">
                {interest.name}
              </Badge>
            ))}
            {topic.sessionCount > 0 && (
              <Badge variant="outline" className="text-[8px]">
                {topic.sessionCount} sessions
              </Badge>
            )}
            {topic.difficulty && (
              <Badge variant="outline" className="text-[8px] border-blue-200 text-blue-600">
                {topic.difficulty}
              </Badge>
            )}
          </div>
          
          <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
            {topic.name}
          </h3>
          
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {topic.description || "Explore this engaging topic in a live conversation session with peers."}
          </p>

          {/* Topic Stats */}
          <div className="flex items-center gap-6 text-xs text-muted-foreground mb-4">
            <div className="flex items-center gap-1">
              <HugeiconsIcon icon={Book02Icon} className="size-3" />
              {topic.vocabulary?.length || 0} words
            </div>
            <div className="flex items-center gap-1">
              <HugeiconsIcon icon={UserGroupIcon} className="size-3" />
              {topic.sessionCount || 0} sessions
            </div>
            <div className="flex items-center gap-1">
              <HugeiconsIcon icon={ChartUpIcon} className="size-3" />
              {topic.usageCount || 0} uses
            </div>
            <div className="flex items-center gap-1">
              <HugeiconsIcon icon={Clock01Icon} className="size-3" />
              15-30 min
            </div>
          </div>

          {/* Quick vocabulary preview */}
          {topic.vocabulary && topic.vocabulary.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {topic.vocabulary.slice(0, 3).map((word: string, i: number) => (
                <span 
                  key={i}
                  className="px-2 py-1 bg-muted text-xs rounded border border-border"
                >
                  {word}
                </span>
              ))}
              {topic.vocabulary.length > 3 && (
                <span className="px-2 py-1 bg-muted text-xs rounded border border-border">
                  +{topic.vocabulary.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
        
        <div className="flex flex-col gap-2 ml-6">
          <Link href={`/topic/${topic._id}`}>
            <Button variant="outline" size="sm">
              View Details
            </Button>
          </Link>
          <Button size="sm" className="w-full">
            Find Sessions
          </Button>
        </div>
      </div>
    </div>
  );
}
