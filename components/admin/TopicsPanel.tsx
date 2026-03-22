'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id, Doc } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Add01Icon,
  Search01Icon,
  Edit02Icon,
  Delete01Icon,
  EyeIcon,
  FolderIcon,
  Link01Icon,
  Book01Icon,
  HelpCircleIcon,
  ListChecks,
  TrendingUp,
  CheckCircle,
  XCircle,
  ArrowRight01Icon,
  FolderOpenIcon,
  List,
  CollapseIcon,
  ExpandIcon,
} from "@hugeicons/core-free-icons";

type Topic = Doc<"topics">;

type TopicWithChildren = Topic & { children: TopicWithChildren[] };

interface TopicWithRelationships extends Topic {
  parent?: Topic;
  children?: Topic[];
  related?: Topic[];
}

export function TopicsPanel() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [viewingTopicId, setViewingTopicId] = useState<Id<'topics'> | null>(null);
  const [viewMode, setViewMode] = useState<'flat' | 'hierarchical'>('hierarchical');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const topics = useQuery(api.topics.list, { 
    category: selectedCategory === 'all' ? undefined : selectedCategory,
    activeOnly: false 
  });
  const hierarchicalTopics = useQuery(api.topics.getHierarchical, { 
    category: selectedCategory === 'all' ? undefined : selectedCategory,
    activeOnly: false 
  });
  const categories = useQuery(api.topics.getCategories);
  const topicWithRelationships = useQuery(
    api.topics.getWithRelationships,
    viewingTopicId ? { id: viewingTopicId } : 'skip'
  );

  const createTopic = useMutation(api.topics.create);
  const updateTopic = useMutation(api.topics.update);
  const deleteTopic = useMutation(api.topics.remove);


  const filteredTopics = topics?.filter(topic =>
    topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    topic.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleCreateTopic = async (formData: Partial<Topic>) => {
    try {
      await createTopic(formData as Omit<Topic, '_id' | 'childTopicIds' | 'usageCount'>);
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Failed to create topic:', error);
    }
  };

  const handleUpdateTopic = async (formData: Partial<Topic>) => {
    if (!editingTopic) return;
    try {
      await updateTopic({ id: editingTopic._id, ...formData });
      setEditingTopic(null);
    } catch (error) {
      console.error('Failed to update topic:', error);
    }
  };

  const handleDeleteTopic = async (topicId: Id<'topics'>) => {
    try {
      await deleteTopic({ id: topicId });
    } catch (error) {
      console.error('Failed to delete topic:', error);
    }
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Topics Library</h1>
          <p className="text-muted-foreground">
            Manage conversation topics for language exchange sessions
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} className="flex items-center gap-2">
          <HugeiconsIcon icon={Add01Icon} className="size-4" />
          Create Topic
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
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
          <SelectTrigger className="w-full sm:w-48">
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
          {viewMode === 'hierarchical' && (
            <>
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
            </>
          )}
        </div>
      </div>

      {/* Topics Display */}
      {viewMode === 'flat' ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTopics.map((topic) => (
            <TopicCard
              key={topic._id}
              topic={topic}
              onView={() => setViewingTopicId(topic._id)}
              onEdit={() => setEditingTopic(topic)}
              onDelete={handleDeleteTopic}
              isChild={false}
            />
          ))}
        </div>
      ) : (
        <HierarchicalTopicsView
          topics={hierarchicalTopics || []}
          searchTerm={searchTerm}
          onView={(id: Id<'topics'>) => setViewingTopicId(id)}
          onEdit={(topic: Topic) => setEditingTopic(topic)}
          onDelete={handleDeleteTopic}
          expandedNodes={expandedNodes}
          setExpandedNodes={setExpandedNodes}
        />
      )}

      {/* Create/Edit Topic Dialog */}
      {(isCreateDialogOpen || editingTopic) && (
        <TopicFormDialog
          topic={editingTopic}
          categories={(categories || []).filter(Boolean) as string[]}
          onSubmit={editingTopic ? handleUpdateTopic : handleCreateTopic}
          onCancel={() => {
            setIsCreateDialogOpen(false);
            setEditingTopic(null);
          }}
        />
      )}

      {/* View Topic Dialog */}
      {topicWithRelationships && (
        <TopicViewDialog
          topic={topicWithRelationships as TopicWithRelationships}
          onClose={() => setViewingTopicId(null)}
        />
      )}
    </div>
  );
}

interface TopicFormDialogProps {
  topic: Topic | null;
  categories: string[];
  onSubmit: (data: Partial<Topic>) => void;
  onCancel: () => void;
}

function TopicFormDialog({ topic, categories, onSubmit, onCancel }: TopicFormDialogProps) {
  const [formData, setFormData] = useState<Partial<Topic>>({
    name: '',
    description: '',
    icon: '',
    category: '',
    difficulty: 'beginner',
    keywords: [],
    vocabulary: [],
    questions: [],
    options: [],
    isActive: true,
    ...topic,
  });

  const [newKeyword, setNewKeyword] = useState('');
  const [newVocabulary, setNewVocabulary] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [newOption, setNewOption] = useState('');

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onCancel]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const addToArray = (field: keyof Topic, value: string, setValue: (val: string) => void) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        [field]: [...(prev[field] as string[] || []), value.trim()]
      }));
      setValue('');
    }
  };

  const removeFromArray = (field: keyof Topic, index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] as string[] || []).filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-6">
            {topic ? 'Edit Topic' : 'Create New Topic'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="name">Topic Name *</Label>
                <Input
                  id="name"
                  value={formData.name || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Technology & Innovation"
                  required
                />
              </div>
              
              <div className="md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of the topic..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="icon">Icon (Emoji)</Label>
                <Input
                  id="icon"
                  value={formData.icon || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                  placeholder="💻"
                />
              </div>

              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category || ''}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select
                  value={formData.difficulty || 'beginner'}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, difficulty: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive ?? true}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded"
                />
                <Label htmlFor="isActive">Active (available for matching)</Label>
              </div>
            </div>

            {/* Keywords */}
            <div>
              <Label>Keywords</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  placeholder="Add keyword..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToArray('keywords', newKeyword, setNewKeyword))}
                />
                <Button
                  type="button"
                  onClick={() => addToArray('keywords', newKeyword, setNewKeyword)}
                  variant="outline"
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {formData.keywords?.map((keyword, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {keyword}
                    <button
                      type="button"
                      onClick={() => removeFromArray('keywords', index)}
                      className="ml-1 text-xs"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Vocabulary */}
            <div>
              <Label>Vocabulary</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newVocabulary}
                  onChange={(e) => setNewVocabulary(e.target.value)}
                  placeholder="Add vocabulary term..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToArray('vocabulary', newVocabulary, setNewVocabulary))}
                />
                <Button
                  type="button"
                  onClick={() => addToArray('vocabulary', newVocabulary, setNewVocabulary)}
                  variant="outline"
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {formData.vocabulary?.map((term, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {term}
                    <button
                      type="button"
                      onClick={() => removeFromArray('vocabulary', index)}
                      className="ml-1 text-xs"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Questions */}
            <div>
              <Label>Discussion Questions</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Add discussion question..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToArray('questions', newQuestion, setNewQuestion))}
                />
                <Button
                  type="button"
                  onClick={() => addToArray('questions', newQuestion, setNewQuestion)}
                  variant="outline"
                >
                  Add
                </Button>
              </div>
              <div className="space-y-1">
                {formData.questions?.map((question, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm">{question}</span>
                    <button
                      type="button"
                      onClick={() => removeFromArray('questions', index)}
                      className="text-red-500 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Options */}
            <div>
              <Label>Activity Options</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newOption}
                  onChange={(e) => setNewOption(e.target.value)}
                  placeholder="Add activity option..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToArray('options', newOption, setNewOption))}
                />
                <Button
                  type="button"
                  onClick={() => addToArray('options', newOption, setNewOption)}
                  variant="outline"
                >
                  Add
                </Button>
              </div>
              <div className="space-y-1">
                {formData.options?.map((option, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm">{option}</span>
                    <button
                      type="button"
                      onClick={() => removeFromArray('options', index)}
                      className="text-red-500 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="submit">
                {topic ? 'Update Topic' : 'Create Topic'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

interface TopicViewDialogProps {
  topic: TopicWithRelationships;
  onClose: () => void;
}

function TopicViewDialog({ topic, onClose }: TopicViewDialogProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              {topic.icon && <span className="text-3xl">{topic.icon}</span>}
              <div>
                <h2 className="text-2xl font-bold">{topic.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  {topic.category && <Badge variant="secondary">{topic.category}</Badge>}
                  <Badge className={
                    topic.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                    topic.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {topic.difficulty}
                  </Badge>
                  {topic.isActive ? (
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                  ) : (
                    <Badge variant="destructive">Inactive</Badge>
                  )}
                </div>
              </div>
            </div>
            <Button variant="ghost" onClick={onClose}>
              ×
            </Button>
          </div>

          {topic.description && (
            <div className="mb-6">
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{topic.description}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Relationships */}
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <HugeiconsIcon icon={FolderIcon} className="size-4" />
                  Parent Topic
                </h3>
                {topic.parent ? (
                  <Badge variant="outline">{topic.parent.name}</Badge>
                ) : (
                  <p className="text-muted-foreground text-sm">No parent topic</p>
                )}
              </div>

              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <HugeiconsIcon icon={FolderIcon} className="size-4" />
                  Child Topics
                </h3>
                <div className="flex flex-wrap gap-1">
                  {topic.children?.length ? (
                    topic.children.map((child) => (
                      <Badge key={child._id} variant="outline">
                        {child.name}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-sm">No child topics</p>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <HugeiconsIcon icon={Link01Icon} className="size-4" />
                  Related Topics
                </h3>
                <div className="flex flex-wrap gap-1">
                  {topic.related?.length ? (
                    topic.related.map((related) => (
                      <Badge key={related._id} variant="outline">
                        {related.name}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-sm">No related topics</p>
                  )}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Keywords</h3>
                <div className="flex flex-wrap gap-1">
                  {topic.keywords.length ? (
                    topic.keywords.map((keyword, index) => (
                      <Badge key={index} variant="secondary">
                        {keyword}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-sm">No keywords</p>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <HugeiconsIcon icon={Book01Icon} className="size-4" />
                  Vocabulary
                </h3>
                <div className="flex flex-wrap gap-1">
                  {topic.vocabulary.length ? (
                    topic.vocabulary.map((term, index) => (
                      <Badge key={index} variant="outline">
                        {term}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-sm">No vocabulary</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Questions */}
          {topic.questions.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <HugeiconsIcon icon={HelpCircleIcon} className="size-4" />
                Discussion Questions
              </h3>
              <div className="space-y-2">
                {topic.questions.map((question, index) => (
                  <div key={index} className="p-3 bg-muted rounded">
                    <p className="text-sm">{question}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Options */}
          {topic.options.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <HugeiconsIcon icon={ListChecks} className="size-4" />
                Activity Options
              </h3>
              <div className="space-y-2">
                {topic.options.map((option, index) => (
                  <div key={index} className="p-3 bg-muted rounded">
                    <p className="text-sm">{option}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="mt-6 pt-4 border-t">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Usage Count: <strong>{topic.usageCount}</strong></span>
              <span>Status: <strong>{topic.isActive ? 'Active' : 'Inactive'}</strong></span>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <Button onClick={onClose}>Close</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Topic Card Component
interface TopicCardProps {
  topic: Topic;
  onView: () => void;
  onEdit: () => void;
  onDelete: (id: Id<'topics'>) => void;
  isChild: boolean;
}

function TopicCard({ topic, onView, onEdit, onDelete, isChild }: TopicCardProps) {
  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className={`hover:shadow-lg transition-shadow ${isChild ? 'ml-6 border-l-4 border-l-blue-200' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between overflow-hidden">
          <div className="flex items-center gap-3 overflow-hidden">
            {topic.icon && <span className="text-2xl">{topic.icon}</span>}
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg truncate w-full">{topic.name}</CardTitle>
              {topic.category && (
                <Badge variant="secondary" className="mt-1">
                  {topic.category}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {topic.isActive ? (
              <HugeiconsIcon icon={CheckCircle} className="size-4 text-green-500" />
            ) : (
              <HugeiconsIcon icon={XCircle} className="size-4 text-red-500" />
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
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

        <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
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

        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onView}
            className="flex items-center gap-1"
          >
            <HugeiconsIcon icon={EyeIcon} className="size-3" />
            View
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="flex items-center gap-1"
          >
            <HugeiconsIcon icon={Edit02Icon} className="size-3" />
            Edit
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-1 text-red-600 hover:text-red-700"
              >
                <HugeiconsIcon icon={Delete01Icon} className="size-3" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Topic</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete &ldquo;{topic.name}&rdquo;? This action cannot be undone and will remove all relationships.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onDelete(topic._id)}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}

// Hierarchical Topics View Component
interface HierarchicalTopicsViewProps {
  topics: TopicWithChildren[];
  searchTerm: string;
  onView: (id: Id<'topics'>) => void;
  onEdit: (topic: Topic) => void;
  onDelete: (id: Id<'topics'>) => void;
  expandedNodes: Set<string>;
  setExpandedNodes: (nodes: Set<string>) => void;
}

function HierarchicalTopicsView({ topics, searchTerm, onView, onEdit, onDelete, expandedNodes, setExpandedNodes }: HierarchicalTopicsViewProps) {
  const filterTopics = (topicList: TopicWithChildren[]): TopicWithChildren[] => {
    return topicList.filter(topic => 
      topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      topic.description?.toLowerCase().includes(searchTerm.toLowerCase())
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
    <div className="space-y-4">
      {filteredTopics.map((topic) => (
        <TopicTreeNode
          key={topic._id}
          topic={topic}
          level={0}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          expandedNodes={expandedNodes}
          setExpandedNodes={setExpandedNodes}
        />
      ))}
    </div>
  );
}

// Topic Tree Node Component
interface TopicTreeNodeProps {
  topic: TopicWithChildren;
  level: number;
  onView: (id: Id<'topics'>) => void;
  onEdit: (topic: Topic) => void;
  onDelete: (id: Id<'topics'>) => void;
  expandedNodes: Set<string>;
  setExpandedNodes: (nodes: Set<string>) => void;
}

function TopicTreeNode({ topic, level, onView, onEdit, onDelete, expandedNodes, setExpandedNodes }: TopicTreeNodeProps) {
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
    <div className={`${level > 0 ? 'ml-6' : ''}`}>
      <Card className={`hover:shadow-lg transition-shadow relative ${
        isRoot ? 'border-2 border-blue-200 bg-blue-50/30' : 
        level === 1 ? 'border-l-4 border-l-green-200' : 
        'border-l-2 border-l-gray-200'
      }`}>
        {hasChildren && (
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleExpanded}
            className="absolute right-2 top-2 bottom-2 h-auto w-8 hover:bg-muted/50 flex items-center justify-center"
          >
            <HugeiconsIcon 
              icon={ArrowRight01Icon} 
              className={`size-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} 
            />
          </Button>
        )}
        <CardHeader className="pb-3 pr-12">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 flex-1">
              {topic.icon && <span className="text-2xl">{topic.icon}</span>}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-lg">{topic.name}</CardTitle>
                  {isRoot && <Badge className="bg-blue-100 text-blue-800">Parent</Badge>}
                  {level === 1 && <Badge variant="outline" className="text-green-700">Sub-topic</Badge>}
                  {level > 1 && <Badge variant="outline" className="text-gray-600">Derived</Badge>}
                </div>
                {topic.category && (
                  <Badge variant="secondary" className="mt-1">
                    {topic.category}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {topic.isActive ? (
                <HugeiconsIcon icon={CheckCircle} className="size-4 text-green-500" />
              ) : (
                <HugeiconsIcon icon={XCircle} className="size-4 text-red-500" />
              )}
              {hasChildren && (
                <Badge variant="outline" className="text-xs">
                  {topic.children.length} {topic.children.length === 1 ? 'child' : 'children'}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pr-12">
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

          <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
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

          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onView(topic._id)}
              className="flex items-center gap-1"
            >
              <HugeiconsIcon icon={EyeIcon} className="size-3" />
              View
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(topic)}
              className="flex items-center gap-1"
            >
              <HugeiconsIcon icon={Edit02Icon} className="size-3" />
              Edit
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center gap-1 text-red-600 hover:text-red-700"
                >
                  <HugeiconsIcon icon={Delete01Icon} className="size-3" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Topic</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete &ldquo;{topic.name}&rdquo;? This action cannot be undone and will remove all relationships.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(topic._id)}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
      
      {hasChildren && isExpanded && (
        <div className="mt-2 space-y-2">
          {topic.children.map((child) => (
            <TopicTreeNode
              key={child._id}
              topic={child}
              level={level + 1}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
              expandedNodes={expandedNodes}
              setExpandedNodes={setExpandedNodes}
            />
          ))}
        </div>
      )}
    </div>
  );
}
