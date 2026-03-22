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
  List,
  FolderOpenIcon,
  CollapseIcon,
  ExpandIcon,
  CheckCircle,
  XCircle,
  TrendingUp,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";

type Topic = Doc<"topics">;
type TopicWithChildren = Topic & { children: TopicWithChildren[] };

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
  const [viewMode, setViewMode] = useState<'flat' | 'hierarchical'>('flat');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const topics = useQuery(api.topics.list, { 
    category: selectedCategory === 'all' ? undefined : selectedCategory,
    activeOnly: true 
  });
  const hierarchicalTopics = useQuery(api.topics.getHierarchical, { 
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

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <HugeiconsIcon icon={Search01Icon} className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search topics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories?.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <div className="flex gap-1 p-1 bg-muted rounded-lg">
            <Button
              variant={viewMode === 'flat' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('flat')}
              className="flex items-center gap-2"
            >
              <HugeiconsIcon icon={List} className="size-4" />
              Flat
            </Button>
            <Button
              variant={viewMode === 'hierarchical' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('hierarchical')}
              className="flex items-center gap-2"
            >
              <HugeiconsIcon icon={FolderOpenIcon} className="size-4" />
              Hierarchical
            </Button>
          </div>
        </div>

        {viewMode === 'hierarchical' && (
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpandedNodes(new Set())}
              className="flex items-center gap-2"
              title="Collapse all"
            >
              <HugeiconsIcon icon={CollapseIcon} className="size-4" />
              Collapse All
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const allNodeIds = new Set<string>();
                const collectIds = (topics: TopicWithChildren[]) => {
                  topics.forEach(topic => {
                    if (topic.children.length > 0) {
                      allNodeIds.add(topic._id);
                      collectIds(topic.children);
                    }
                  });
                };
                collectIds(hierarchicalTopics || []);
                setExpandedNodes(allNodeIds);
              }}
              className="flex items-center gap-2"
              title="Expand all"
            >
              <HugeiconsIcon icon={ExpandIcon} className="size-4" />
              Expand All
            </Button>
          </div>
        )}
      </div>

      {/* Selection Info */}
      <div className="text-sm text-muted-foreground">
        Select a topic for this time slot
      </div>

      {/* Topics Display */}
      <div className="max-h-96 overflow-y-auto">
        {viewMode === 'flat' ? (
          <div className="grid gap-3">
            {filteredTopics.map((topic) => (
              <TopicCard
                key={topic._id}
                topic={topic}
                isSelected={isTopicSelected(topic._id)}
                onClick={() => handleTopicClick(topic._id)}
              />
            ))}
          </div>
        ) : (
          <HierarchicalTopicsView
            topics={hierarchicalTopics || []}
            searchTerm={searchTerm}
            expandedNodes={expandedNodes}
            setExpandedNodes={setExpandedNodes}
            excludeTopicIds={excludeTopicIds}
            selectedTopicIds={selectedTopicId ? [selectedTopicId] : []}
            onTopicClick={handleTopicClick}
          />
        )}
      </div>
    </div>
  );
}

interface TopicCardProps {
  topic: Topic;
  isSelected: boolean;
  onClick: () => void;
}

function TopicCard({ topic, isSelected, onClick }: TopicCardProps) {
  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card 
      className={`hover:shadow-lg transition-shadow cursor-pointer hover:bg-muted/50 ${
        isSelected ? 'ring-2 ring-primary bg-primary/5' : ''
      }`}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {topic.icon && <span className="text-lg">{topic.icon}</span>}
            <div className="flex-1 min-w-0">
              <CardTitle className="text-sm truncate">{topic.name}</CardTitle>
              {topic.category && (
                <Badge variant="secondary" className="mt-1 text-xs">
                  {topic.category}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {isSelected && (
              <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-primary-foreground rounded-full" />
              </div>
            )}
            {topic.isActive ? (
              <HugeiconsIcon icon={CheckCircle} className="size-3 text-green-500" />
            ) : (
              <HugeiconsIcon icon={XCircle} className="size-3 text-red-500" />
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {topic.description && (
          <CardDescription className="mb-2 line-clamp-2 text-xs">
            {topic.description}
          </CardDescription>
        )}
          
        <div className="flex flex-wrap gap-1 mb-2">
          {topic.keywords.slice(0, 2).map((keyword, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {keyword}
            </Badge>
          ))}
          {topic.keywords.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{topic.keywords.length - 2}
            </Badge>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            {topic.difficulty && (
              <Badge className={`${getDifficultyColor(topic.difficulty)} text-xs`}>
                {topic.difficulty}
              </Badge>
            )}
            <span className="flex items-center gap-1">
              <HugeiconsIcon icon={TrendingUp} className="size-2" />
              {topic.usageCount}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Hierarchical Topics View Component
interface HierarchicalTopicsViewProps {
  topics: TopicWithChildren[];
  searchTerm: string;
  expandedNodes: Set<string>;
  setExpandedNodes: (nodes: Set<string>) => void;
  excludeTopicIds: string[];
  selectedTopicIds: string[];
  onTopicClick: (topicId: string) => void;
}

function HierarchicalTopicsView({ 
  topics, 
  searchTerm, 
  expandedNodes, 
  setExpandedNodes,
  excludeTopicIds,
  selectedTopicIds,
  onTopicClick
}: HierarchicalTopicsViewProps) {
  const filterTopics = (topicList: TopicWithChildren[]): TopicWithChildren[] => {
    return topicList.filter(topic => 
      !excludeTopicIds.includes(topic._id) &&
      (topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
       topic.description?.toLowerCase().includes(searchTerm.toLowerCase()))
    ).map(topic => ({
      ...topic,
      children: filterTopics(topic.children)
    }));
  };

  const filteredTopics = filterTopics(topics);

  if (filteredTopics.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No topics found matching your search.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {filteredTopics.map((topic) => (
        <TopicTreeNode
          key={topic._id}
          topic={topic}
          level={0}
          expandedNodes={expandedNodes}
          setExpandedNodes={setExpandedNodes}
          isSelected={selectedTopicIds.includes(topic._id)}
          onClick={() => onTopicClick(topic._id)}
          onTopicClick={onTopicClick}
          selectedTopicIds={selectedTopicIds}
        />
      ))}
    </div>
  );
}

// Topic Tree Node Component
interface TopicTreeNodeProps {
  topic: TopicWithChildren;
  level: number;
  expandedNodes: Set<string>;
  setExpandedNodes: (nodes: Set<string>) => void;
  isSelected: boolean;
  onClick: () => void;
  onTopicClick: (topicId: string) => void;
  selectedTopicIds: string[];
}

function TopicTreeNode({ 
  topic, 
  level, 
  expandedNodes, 
  setExpandedNodes, 
  isSelected, 
  onClick,
  onTopicClick,
  selectedTopicIds
}: TopicTreeNodeProps) {
  const isExpanded = expandedNodes.has(topic._id);
  const hasChildren = topic.children.length > 0;
  const isRoot = level === 0;

  const toggleExpanded = () => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(topic._id)) {
      newExpanded.delete(topic._id);
    } else {
      newExpanded.add(topic._id);
    }
    setExpandedNodes(newExpanded);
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
    <div className={`${level > 0 ? 'ml-4' : ''}`}>
      <Card 
        className={`hover:shadow-lg transition-shadow relative cursor-pointer hover:bg-muted/50 ${
          isSelected ? 'ring-2 ring-primary bg-primary/5' : ''
        } ${
          isRoot ? 'border-2 border-blue-200 bg-blue-50/30' : 
          level === 1 ? 'border-l-4 border-l-green-200' : 
          'border-l-2 border-l-gray-200'
        }`}
        onClick={onClick}
      >
        {hasChildren && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              toggleExpanded();
            }}
            className="absolute right-2 top-2 bottom-2 h-auto w-6 hover:bg-muted/50 flex items-center justify-center"
          >
            <HugeiconsIcon 
              icon={ArrowRight01Icon} 
              className={`size-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} 
            />
          </Button>
        )}
        <CardHeader className="pb-2 pr-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2 flex-1">
              {topic.icon && <span className="text-lg">{topic.icon}</span>}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-sm truncate">{topic.name}</CardTitle>
                  {isRoot && <Badge className="bg-blue-100 text-blue-800 text-xs">Parent</Badge>}
                  {level === 1 && <Badge variant="outline" className="text-green-700 text-xs">Sub-topic</Badge>}
                  {level > 1 && <Badge variant="outline" className="text-gray-600 text-xs">Derived</Badge>}
                </div>
                {topic.category && (
                  <Badge variant="secondary" className="mt-1 text-xs">
                    {topic.category}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {isSelected && (
                <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-primary-foreground rounded-full" />
                </div>
              )}
              {topic.isActive ? (
                <HugeiconsIcon icon={CheckCircle} className="size-3 text-green-500" />
              ) : (
                <HugeiconsIcon icon={XCircle} className="size-3 text-red-500" />
              )}
              {hasChildren && (
                <Badge variant="outline" className="text-xs">
                  {topic.children.length}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {topic.description && (
            <CardDescription className="mb-2 line-clamp-2 text-xs">
              {topic.description}
            </CardDescription>
          )}
            
          <div className="flex flex-wrap gap-1 mb-2">
            {topic.keywords.slice(0, 2).map((keyword, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {keyword}
              </Badge>
            ))}
            {topic.keywords.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{topic.keywords.length - 2}
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              {topic.difficulty && (
                <Badge className={`${getDifficultyColor(topic.difficulty)} text-xs`}>
                  {topic.difficulty}
                </Badge>
              )}
              <span className="flex items-center gap-1">
                <HugeiconsIcon icon={TrendingUp} className="size-2" />
                {topic.usageCount}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {hasChildren && isExpanded && (
        <div className="mt-1 space-y-1">
          {topic.children.map((child) => (
            <TopicTreeNode
              key={child._id}
              topic={child}
              level={level + 1}
              expandedNodes={expandedNodes}
              setExpandedNodes={setExpandedNodes}
              isSelected={selectedTopicIds.includes(child._id)}
              onClick={() => onTopicClick(child._id)}
              onTopicClick={onTopicClick}
              selectedTopicIds={selectedTopicIds}
            />
          ))}
        </div>
      )}
    </div>
  );
}
