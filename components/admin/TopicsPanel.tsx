'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Add01Icon,
  Search01Icon,
  CheckCircle,
  XCircle,
  TrendingUp,
  SparklesIcon,
  Loading03Icon,
  Refresh01Icon
} from "@hugeicons/core-free-icons";
import { requestNotificationPermission, sendNotification } from '@/lib/browser-notifications';

type Topic = Doc<"topics">;
type Interest = Doc<"interests">;

const getDifficultyColor = (difficulty?: string) => {
  switch (difficulty) {
    case 'beginner': return 'bg-green-100 text-green-800';
    case 'intermediate': return 'bg-yellow-100 text-yellow-800';
    case 'advanced': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export function TopicsPanel() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInterestId, setSelectedInterestId] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);

  const interests = useQuery(api.interests.list);
  const topics = useQuery(api.topics.list, {
    interestId: selectedInterestId === 'all' ? undefined : selectedInterestId as Id<"interests">,
    activeOnly: false
  });

  const createTopic = useMutation(api.topics.create);
  const updateTopic = useMutation(api.topics.update);

  const filteredTopics = topics?.filter(topic =>
    topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    topic.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleCreateTopic = async (formData: Partial<Topic>) => {
    try {
      await createTopic(formData as Omit<Topic, '_id' | 'usageCount' | 'sessionCount' | 'relatedTopicIds'>);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Topics Library</h1>
          <p className="text-muted-foreground">
            Manage conversation topics linked to Interests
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
        <Select value={selectedInterestId} onValueChange={setSelectedInterestId}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="Filter by Interest" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Interests</SelectItem>
            {interests?.map((interest) => (
              <SelectItem key={interest._id} value={interest._id}>
                {interest.icon} {interest.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Topics Display */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredTopics.map((topic) => (
          <TopicCard
            key={topic._id}
            topic={topic}
            interests={interests || []}
            onEdit={() => setEditingTopic(topic)}
          />
        ))}
        {filteredTopics.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed rounded-xl text-muted-foreground">
            No topics found.
          </div>
        )}
      </div>

      {/* Create/Edit Topic Dialog */}
      {(isCreateDialogOpen || editingTopic) && (
        <TopicFormDialog
          topic={editingTopic}
          interests={interests || []}
          onSubmit={editingTopic ? handleUpdateTopic : handleCreateTopic}
          onCancel={() => {
            setIsCreateDialogOpen(false);
            setEditingTopic(null);
          }}
        />
      )}
    </div>
  );
}

interface TopicFormDialogProps {
  topic: Topic | null;
  interests: Interest[];
  onSubmit: (data: Partial<Topic>) => void;
  onCancel: () => void;
}

function TopicFormDialog({ topic, interests, onSubmit, onCancel }: TopicFormDialogProps) {
  const [formData, setFormData] = useState<Partial<Topic>>({
    name: '',
    description: '',
    icon: '',
    interestIds: [],
    difficulty: 'beginner',
    keywords: [],
    vocabulary: [],
    questions: [],
    options: [],
    isActive: true,
    ...topic,
  });

  const [newKeyword, setNewKeyword] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [discardedTopicNames, setDiscardedTopicNames] = useState<string[]>([]);

  const handleGenerate = async () => {
    if (!formData.interestIds || formData.interestIds.length === 0) return;

    // Add current name to discarded list if it exists
    const currentName = formData.name?.trim();
    let updatedDiscarded = discardedTopicNames;
    if (currentName) {
      updatedDiscarded = [...new Set([...discardedTopicNames, currentName])];
      setDiscardedTopicNames(updatedDiscarded);
    }

    setIsGenerating(true);
    try {
      const selectedInterestNames = formData.interestIds.map(id =>
        interests.find(i => i._id === id)?.name
      ).filter(Boolean) as string[];

      const response = await fetch('/api/generate-topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interests: selectedInterestNames,
          difficulty: formData.difficulty === 'beginner' ? 'Beginner' :
            formData.difficulty === 'intermediate' ? 'Intermediate' : 'Advanced',
          discardedTopics: updatedDiscarded,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate');
      const data = await response.json();

      if (data.success && data.topic) {
        setFormData(prev => ({
          ...prev,
          name: data.topic.name,
          description: data.topic.description,
          icon: data.topic.icon,
          keywords: data.topic.keywords || [],
        }));

        sendNotification('Topic Generated', {
          body: `AI suggested: ${data.topic.name}`,
          icon: data.topic.icon ? `data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>${data.topic.icon}</text></svg>` : undefined
        });
      }
    } catch (error) {
      console.error('Generation error:', error);
    } finally {
      setIsGenerating(false);
    }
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

  useEffect(() => {
    requestNotificationPermission();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="bg-background rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-border"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          <h2 className="text-2xl font-black mb-6">
            {topic ? 'Edit Topic' : 'Create New Topic'}
          </h2>

          <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Linked Interests - NOW FIRST */}
              <div className="md:col-span-2">
                <Label className="mb-2 block text-xs font-black uppercase text-muted-foreground">Linked Interests</Label>
                <div className="flex flex-wrap gap-2 p-3 border rounded-lg bg-muted/20">
                  {interests.map((interest) => (
                    <button
                      key={interest._id}
                      type="button"
                      onClick={() => {
                        const current = formData.interestIds || [];
                        const next = current.includes(interest._id)
                          ? current.filter(id => id !== interest._id)
                          : [...current, interest._id];
                        setFormData(prev => ({ ...prev, interestIds: next }));
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${formData.interestIds?.includes(interest._id)
                        ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                        : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                        }`}
                    >
                      {interest.icon} {interest.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI GENERATE CTA SECTION */}
              <div className="md:col-span-2 py-4 border-y bg-muted/5 -mx-6 px-6 space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-black uppercase text-primary tracking-widest">AI Topic Generation</Label>
                  <div className="flex bg-muted rounded-lg p-0.5">
                    {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, difficulty: level }))}
                        className={`px-3 py-1 rounded-md text-[10px] font-black uppercase transition-all ${formData.difficulty === level
                          ? 'bg-background text-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isGenerating || !formData.interestIds?.length}
                  className={`w-full h-12 font-black uppercase tracking-tighter text-base gap-3 transition-all ${formData.interestIds?.length
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-muted text-muted-foreground'
                    }`}
                >
                  {isGenerating ? (
                    <HugeiconsIcon icon={Loading03Icon} className="size-5 animate-spin" />
                  ) : (
                    <HugeiconsIcon icon={SparklesIcon} className="size-5" />
                  )}
                  {isGenerating ? 'Generating topic...' : discardedTopicNames.length > 0 ? 'Try Another Version' : 'Generate Topic with AI'}
                </Button>
              </div>

              <div className="md:col-span-2">
                <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">Topic Name *</Label>
                <div className="relative">
                  <Input
                    value={formData.name || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    required
                    className="font-bold pr-10"
                    placeholder="e.g. Sustainable Fashion Trends"
                  />
                  {isGenerating && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin text-primary" />
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-2">
                <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">Description</Label>
                <Textarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  placeholder="What will users discuss?"
                  className="text-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">Icon (Emoji)</Label>
                <Input
                  value={formData.icon || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                  placeholder="👕"
                />
              </div>

              <div>
                <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">Keywords</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={newKeyword}
                    onChange={e => setNewKeyword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addToArray('keywords', newKeyword, setNewKeyword))}
                    placeholder="Press enter to add..."
                  />
                  <Button type="button" variant="outline" onClick={() => addToArray('keywords', newKeyword, setNewKeyword)} className="h-9">Add</Button>
                </div>
                <div className="flex flex-wrap gap-1 min-h-[24px]">
                  {formData.keywords?.map((k, i) => (
                    <Badge key={i} variant="secondary" className="text-[10px] font-bold">{k} <button type="button" onClick={() => removeFromArray('keywords', i)} className="ml-1 text-[12px] leading-none">×</button></Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Arrays: Keywords, Vocabulary, etc. (Simplified) */}
            <div className="space-y-4">
              <div>
                <Label>Keywords</Label>
                <div className="flex gap-2 mb-2">
                  <Input value={newKeyword} onChange={e => setNewKeyword(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addToArray('keywords', newKeyword, setNewKeyword))} />
                  <Button type="button" onClick={() => addToArray('keywords', newKeyword, setNewKeyword)}>Add</Button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {formData.keywords?.map((k, i) => (
                    <Badge key={i} variant="secondary">{k} <button type="button" onClick={() => removeFromArray('keywords', i)} className="ml-1 text-[10px]">×</button></Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
              <Button type="submit" className="font-bold">
                {topic ? 'Update Topic' : 'Create Topic'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function TopicCard({ topic, interests, onEdit }: { topic: Topic; interests: Interest[]; onEdit: () => void }) {
  const topicInterests = interests.filter(i => topic.interestIds.includes(i._id));

  return (
    <Card className="hover:shadow-lg transition-all cursor-pointer group" onClick={onEdit}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{topic.icon || '📝'}</span>
            <div>
              <CardTitle className="text-lg font-bold">{topic.name}</CardTitle>
              <div className="flex flex-wrap gap-1 mt-1">
                {topicInterests.map(i => (
                  <Badge key={i._id} variant="secondary" className="text-[9px] px-1.5 py-0 uppercase font-black tracking-tight">{i.name}</Badge>
                ))}
              </div>
            </div>
          </div>
          {topic.isActive ? <HugeiconsIcon icon={CheckCircle} className="size-4 text-green-500" /> : <HugeiconsIcon icon={XCircle} className="size-4 text-red-500" />}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{topic.description}</p>
        <div className="flex items-center justify-between">
          <Badge className={getDifficultyColor(topic.difficulty)}>{topic.difficulty}</Badge>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <HugeiconsIcon icon={TrendingUp} className="size-3" />
            {topic.usageCount} sessions
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
