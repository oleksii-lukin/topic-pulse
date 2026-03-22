'use client';

import { useState, useMemo } from 'react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Doc } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Search01Icon,
  TrendingUp,
  CheckCircle,
  XCircle,
} from "@hugeicons/core-free-icons";

type Topic = Doc<"topics">;

interface TopicSelectorProps {
  selectedTopicId?: string;
  onTopicSelect: (topicId: string) => void;
  excludeTopicIds?: string[];
  topics: Topic[];
}

export function TopicSelector({
  selectedTopicId,
  onTopicSelect,
  excludeTopicIds = [],
  topics: allTopics,
}: TopicSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const topics = useQuery(api.topics.list, { 
    category: selectedCategory === 'all' ? undefined : selectedCategory,
    activeOnly: true 
  });
  const categories = useQuery(api.topics.getCategories);

  const filteredTopics = useMemo(() => {
    const topicsToFilter = allTopics || topics || [];
    return topicsToFilter.filter(topic => 
      !excludeTopicIds.includes(topic._id) &&
      (topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
       topic.description?.toLowerCase().includes(searchTerm.toLowerCase()))
    ) || [];
  }, [topics, allTopics, excludeTopicIds, searchTerm]);

  const handleTopicClick = (topicId: string) => {
    onTopicSelect(topicId);
  };

  const isTopicSelected = (topicId: string) => {
    return selectedTopicId === topicId;
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <HugeiconsIcon icon={Search01Icon} className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search topics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories?.map((category) => (
              <SelectItem key={category} value={category || ''}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Topics Display */}
      <div className="max-h-96 overflow-y-auto">
        <div className="grid gap-3">
          {filteredTopics.map((topic) => (
            <Card 
              className={`hover:shadow-lg transition-shadow cursor-pointer hover:bg-muted/50 ${
                isTopicSelected(topic._id) ? 'ring-2 ring-primary bg-primary/5' : ''
              }`}
              onClick={() => handleTopicClick(topic._id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {topic.icon && <span className="text-2xl">{topic.icon}</span>}
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{topic.name}</CardTitle>
                      {topic.category && (
                        <Badge variant="secondary" className="mt-1">
                          {topic.category}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {isTopicSelected(topic._id) && (
                      <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-primary-foreground rounded-full" />
                      </div>
                    )}
                    {topic.isActive ? (
                      <HugeiconsIcon icon={CheckCircle} className="size-4 text-green-500" />
                    ) : (
                      <HugeiconsIcon icon={XCircle} className="size-4 text-red-500" />
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {topic.description && (
                  <CardDescription className="mb-3 line-clamp-2">
                    {topic.description}
                  </CardDescription>
                )}
                  
                <div className="flex flex-wrap gap-1 mb-3">
                  {topic.keywords.slice(0, 3).map((keyword, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                  {topic.keywords.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{topic.keywords.length - 3}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-4">
                    {topic.difficulty && (
                      <Badge className={getDifficultyColor(topic.difficulty)}>
                        {topic.difficulty}
                      </Badge>
                    )}
                    <span className="flex items-center gap-1">
                      <HugeiconsIcon icon={TrendingUp} className="size-3" />
                      {topic.usageCount}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
