'use client';

import { useState, useMemo, useEffect } from 'react';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { api } from '@/convex/_generated/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  SparklesIcon,
  Loading03Icon,
} from '@hugeicons/core-free-icons';
import { requestNotificationPermission, sendNotification } from '@/lib/browser-notifications';
import { FunctionArgs } from 'convex/server';

type Topic = Doc<"topics">;
type Interest = Doc<"interests">;
type Event = Doc<"events">;
type CreateTopicArgs = FunctionArgs<typeof api.topics.create>;

interface TopicFormCalendarDialogProps {
  topic?: Topic | null;
  interests: Interest[];
  dayEvents: Event[];
  preSelectedInterestIds: Id<"interests">[];
  onSubmit: (data: FunctionArgs<typeof api.topics.create>) => void;
  onCancel: () => void;
}

export function TopicFormCalendarDialog({
  topic,
  interests,
  dayEvents,
  preSelectedInterestIds,
  onSubmit,
  onCancel
}: TopicFormCalendarDialogProps) {
  const [formData, setFormData] = useState<FunctionArgs<typeof api.topics.create>>({
    name: '',
    description: '',
    icon: '',
    interestIds: preSelectedInterestIds,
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

  // ── Hierarchical Interest Tag Cloud Logic ───────────────────────────────────────

  const tiers = useMemo(() => {
    const mainEvents = dayEvents.filter(e => e.role === 'main').sort((a, b) => a.start - b.start);
    const modEvents = dayEvents.filter(e => e.role === 'modifier').sort((a, b) => a.start - b.start);

    const level1Ids = new Set(mainEvents.map(e => e.interestId));
    const level2Ids = new Set(modEvents.map(e => e.interestId));

    // Tier 1: Main pulses (all slots, including repeats)
    const level1 = mainEvents.map(e => ({
      event: e,
      interest: interests.find(i => i._id === e.interestId)
    })).filter(pair => !!pair.interest) as { event: Event, interest: Interest }[];

    // Tier 2: Modifiers (all slots, including repeats)
    const level2 = modEvents.map(e => ({
      event: e,
      interest: interests.find(i => i._id === e.interestId)
    })).filter(pair => !!pair.interest) as { event: Event, interest: Interest }[];

    // Level 3: the rest
    const level3 = interests.filter(i => !level1Ids.has(i._id) && !level2Ids.has(i._id));

    return { level1, level2, level3 };
  }, [dayEvents, interests]);

  // ───────────────────────────────────────────────────────────────────────────────

  const addToArray = (field: keyof CreateTopicArgs, value: string, setValue: (val: string) => void) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        [field]: [...(prev[field] as string[] || []), value.trim()]
      }));
      setValue('');
    }
  };

  const removeFromArray = (field: keyof CreateTopicArgs, index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] as string[] || []).filter((_, i) => i !== index)
    }));
  };

  const toggleInterest = (id: Id<"interests">) => {
    const current = formData.interestIds || [];
    const next = current.includes(id)
      ? current.filter(cid => cid !== id)
      : [...current, id];
    setFormData(prev => ({ ...prev, interestIds: next }));
  };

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
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black uppercase tracking-tight">
              {topic ? 'Edit Topic' : 'Create New Topic'}
            </h2>
            <div className="flex gap-2">
              <Badge variant="outline" className="text-[10px] font-black uppercase bg-primary/5 text-primary border-primary/20">
                Calendar Integrated
              </Badge>
            </div>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 3-Tier Interest Tag Cloud - NOW FIRST */}
              <div className="md:col-span-2 space-y-4">
                <Label className="text-xs font-black uppercase text-muted-foreground block">Linked Interests (3-Tier Context)</Label>

                {/* Level 1: Main Pulses */}
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-primary/60 tracking-widest flex items-center gap-2">
                    🎯 Level 1: Today's Main Pulses
                  </span>
                  <div className="flex flex-wrap gap-2 p-3 border rounded-lg bg-primary/5 border-primary/10">
                    {tiers.level1.map(({ event, interest }) => (
                      <button
                        key={event._id}
                        type="button"
                        onClick={() => toggleInterest(interest._id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${formData.interestIds?.includes(interest._id)
                          ? 'bg-primary text-primary-foreground border-primary shadow-md scale-105'
                          : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                          }`}
                      >
                        {interest.icon} {interest.name}
                      </button>
                    ))}
                    {tiers.level1.length === 0 && <span className="text-[10px] text-muted-foreground italic">None scheduled today</span>}
                  </div>
                </div>

                {/* Level 2: Modifiers */}
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-amber-600/60 tracking-widest flex items-center gap-2">
                    🔀 Level 2: Today's Modifiers
                  </span>
                  <div className="flex flex-wrap gap-2 p-3 border rounded-lg bg-amber-500/5 border-amber-500/10">
                    {tiers.level2.map(({ event, interest }) => (
                      <button
                        key={event._id}
                        type="button"
                        onClick={() => toggleInterest(interest._id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${formData.interestIds?.includes(interest._id)
                          ? 'bg-amber-500 text-white border-amber-600 shadow-md scale-105'
                          : 'bg-background text-muted-foreground border-border hover:border-amber-500/30'
                          }`}
                      >
                        {interest.icon} {interest.name}
                      </button>
                    ))}
                    {tiers.level2.length === 0 && <span className="text-[10px] text-muted-foreground italic">None scheduled today</span>}
                  </div>
                </div>

                {/* Level 3: Others */}
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest flex items-center gap-2">
                    📚 Level 3: Other Interests
                  </span>
                  <div className="flex flex-wrap gap-1.5 p-3 border rounded-lg bg-muted/20 max-h-32 overflow-y-auto">
                    {tiers.level3.map((interest) => (
                      <button
                        key={interest._id}
                        type="button"
                        onClick={() => toggleInterest(interest._id)}
                        className={`px-2 py-1 rounded-full text-[10px] font-bold transition-all border ${formData.interestIds?.includes(interest._id)
                          ? 'bg-muted-foreground text-background border-muted-foreground'
                          : 'bg-background text-muted-foreground border-border hover:border-muted-foreground/30'
                          }`}
                      >
                        {interest.icon} {interest.name}
                      </button>
                    ))}
                  </div>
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
                  {isGenerating ? 'Generating topic...' : discardedTopicNames.length > 0 ? 'Try Another Version' : 'Generate Contextual Topic'}
                </Button>

                {!formData.interestIds?.length && (
                  <p className="text-[10px] font-bold text-muted-foreground text-center uppercase tracking-wider">
                    Select interests above to enable AI generation
                  </p>
                )}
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
                <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">Short Description</Label>
                <Textarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  placeholder="How it connects to the daily themes..."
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

            {/* Keywords */}
            <div className="space-y-4">
              <div>
                <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">Keywords</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={newKeyword}
                    onChange={e => setNewKeyword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addToArray('keywords', newKeyword, setNewKeyword))}
                    placeholder="Press enter to add..."
                  />
                  <Button type="button" variant="outline" onClick={() => addToArray('keywords', newKeyword, setNewKeyword)}>Add</Button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {formData.keywords?.map((k, i) => (
                    <Badge key={i} variant="secondary" className="text-[10px] font-bold">{k} <button type="button" onClick={() => removeFromArray('keywords', i)} className="ml-1 text-[12px] leading-none">×</button></Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t">
              <Button type="button" variant="ghost" onClick={onCancel} className="font-bold">Cancel</Button>
              <Button type="submit" className="font-black uppercase tracking-tight">
                {topic ? 'Update Topic' : 'Create Contextual Topic'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
