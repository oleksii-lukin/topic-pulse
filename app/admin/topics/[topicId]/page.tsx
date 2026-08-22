'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id, Doc } from '@/convex/_generated/dataModel';
import { FunctionArgs } from "convex/server";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft01Icon,
  Edit02Icon,
  Delete01Icon,
  FolderIcon,
  SparklesIcon,
  Loading03Icon,
  CheckCircle,
  XCircle,
  TrendingUp,
  Cancel01Icon,
  Tick02Icon,
} from '@hugeicons/core-free-icons';
import { useState, useEffect, Suspense } from 'react';
import { requestNotificationPermission, sendNotification } from '@/lib/browser-notifications';
import { cn } from '@/lib/utils';

type Topic = Doc<'topics'>;
type Interest = Doc<'interests'>;

// ─── Shared Layout Components ────────────────────────────────────────────────

function SectionCard({ title, children, icon: Icon, className }: { title: string; children: React.ReactNode; icon?: any; className?: string }) {
  return (
    <Card className={cn("shadow-sm border-border/60", className)}>
      <CardHeader className="pb-3 border-b border-border/40 mb-4 bg-muted/5">
        <CardTitle className="text-sm font-black uppercase text-muted-foreground flex items-center gap-2 tracking-widest">
          {Icon && <HugeiconsIcon icon={Icon} className="size-4" />}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {children}
      </CardContent>
    </Card>
  );
}

// ─── Unified Topic Dashboard ────────────────────────────────────────────────

function TopicDashboard({
  initialTopic,
  allInterests,
  mode: initialMode,
}: {
  initialTopic?: Topic & { interests: Interest[]; related: Topic[] };
  allInterests: Interest[];
  mode: 'view' | 'edit' | 'create';
}) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [formData, setFormData] = useState<FunctionArgs<typeof api.topics.create>>(
    initialTopic
      ? {
          name: initialTopic.name || '',
          description: initialTopic.description,
          icon: initialTopic.icon,
          interestIds: initialTopic.interestIds || [],
          difficulty: initialTopic.difficulty || 'beginner',
          keywords: initialTopic.keywords || [],
          vocabulary: initialTopic.vocabulary || [],
          questions: initialTopic.questions || [],
          options: initialTopic.options || [],
          isActive: initialTopic.isActive ?? true,
        }
      : {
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
        }
  );

  const [newKeyword, setNewKeyword] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [discardedTopicNames, setDiscardedTopicNames] = useState<string[]>([]);

  const createTopic = useMutation(api.topics.create);
  const updateTopic = useMutation(api.topics.update);
  const deleteTopic = useMutation(api.topics.remove);

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const handleGenerate = async () => {
    if (!formData.interestIds || formData.interestIds.length === 0) return;
    const currentName = formData.name?.trim();
    if (currentName) {
      setDiscardedTopicNames(prev => [...new Set([...prev, currentName])]);
    }
    setIsGenerating(true);
    try {
      const selectedInterestNames = formData.interestIds
        .map(id => allInterests.find(i => i._id === id)?.name)
        .filter(Boolean) as string[];

      const response = await fetch('/api/generate-topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interests: selectedInterestNames,
          difficulty: (formData.difficulty || 'Beginner').charAt(0).toUpperCase() + (formData.difficulty || 'Beginner').slice(1),
          discardedTopics: discardedTopicNames,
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
        sendNotification('Topic Generated', { body: `AI suggested: ${data.topic.name}` });
      }
    } catch (error) {
      console.error('Generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    try {
      if (mode === 'create') {
        const id = await createTopic(formData);
        router.push(`/admin/topics/${id}`);
      } else if (initialTopic) {
        await updateTopic({ id: initialTopic._id, ...formData });
        setMode('view');
      }
    } catch (error) {
      console.error('Failed to save topic:', error);
    }
  };

  const handleDelete = async () => {
    if (!initialTopic) return;
    try {
      await deleteTopic({ id: initialTopic._id });
      router.push('/admin/topics');
    } catch (error) {
      console.error('Failed to delete topic:', error);
    }
  };

  const isEdit = mode === 'edit' || mode === 'create';

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
      {/* ─── Header ─── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border/60">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="sm" onClick={() => router.push('/admin/topics')} className="shrink-0 -ml-2">
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4 mr-2" /> Back
          </Button>
          <div className="flex items-center gap-5">
            <div className="size-16 rounded-2xl bg-muted/30 border border-border/40 flex items-center justify-center text-4xl shadow-inner group transition-all">
              {isEdit ? (
                <input
                  value={formData.icon || ''}
                  onChange={e => setFormData(p => ({ ...p, icon: e.target.value }))}
                  placeholder="📝"
                  className="w-full h-full bg-transparent text-center border-none focus:ring-0 cursor-edit"
                />
              ) : (
                initialTopic?.icon || '📝'
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1 text-[9px] font-black uppercase tracking-wider">
                {(initialTopic?.interests || allInterests.filter(i => formData.interestIds?.includes(i._id))).map(i => (
                  <Badge key={i._id} variant="secondary" className="px-1.5 py-0 bg-primary/10 text-primary border-primary/20">
                    {i.name}
                  </Badge>
                ))}
              </div>
              {isEdit ? (
                <Input
                  value={formData.name || ''}
                  onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                  placeholder="Topic Name"
                  className="text-3xl font-black uppercase tracking-tight h-auto py-1 px-2 -ml-2 bg-transparent border-transparent hover:border-border/40 focus:border-primary transition-all w-full max-w-xl"
                />
              ) : (
                <h1 className="text-4xl font-black uppercase tracking-tighter">{initialTopic?.name}</h1>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isEdit ? (
            <>
              {mode === 'edit' && (
                <Button variant="ghost" onClick={() => setMode('view')} className="gap-2">
                  <HugeiconsIcon icon={Cancel01Icon} className="size-4" /> Cancel
                </Button>
              )}
              <Button onClick={handleSave} className="gap-2 font-black uppercase tracking-widest px-8 h-11 bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                <HugeiconsIcon icon={Tick02Icon} className="size-4" /> {mode === 'create' ? 'Create Topic' : 'Save Changes'}
              </Button>
            </>
          ) : (
            <>
              <Button onClick={() => setMode('edit')} className="gap-2 variant-outline font-bold">
                <HugeiconsIcon icon={Edit02Icon} className="size-4" /> Edit Topic
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="icon" className="shadow-lg shadow-destructive/10">
                    <HugeiconsIcon icon={Delete01Icon} className="size-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-black uppercase">Delete Topic?</AlertDialogTitle>
                    <AlertDialogDescription>This action cannot be undone. This topic will be permanently removed.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground font-black uppercase tracking-wider">Delete Permanently</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ─── Main Content (8 cols) ─── */}
        <div className="lg:col-span-8 space-y-8">
          {/* General Info Section */}
          <SectionCard title="Topic Information" icon={Edit02Icon}>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground/70 tracking-widest px-1">Description</Label>
                {isEdit ? (
                  <Textarea
                    value={formData.description || ''}
                    onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                    rows={4}
                    placeholder="Describe what users should discuss..."
                    className="resize-none text-base leading-relaxed p-4 bg-muted/10 focus:bg-background transition-all"
                  />
                ) : (
                  <p className="text-xl leading-relaxed text-foreground/90 font-medium px-1">
                    {initialTopic?.description || <span className="italic text-muted-foreground">No description provided.</span>}
                  </p>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-8 pt-4 border-t border-border/40">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground/70 tracking-widest px-1">Knowledge Difficulty</Label>
                  {isEdit ? (
                    <div className="flex bg-muted/30 p-1 rounded-xl border border-border/40">
                      {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, difficulty: level }))}
                          className={cn(
                            "flex-1 py-2.5 px-4 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all",
                            formData.difficulty === level ? "bg-background text-foreground shadow-sm border border-border/20" : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <Badge variant="outline" className={cn(
                      "capitalize py-1.5 px-4 text-sm font-bold border-2",
                      initialTopic?.difficulty === 'beginner' && "bg-green-50 text-green-700 border-green-200",
                      initialTopic?.difficulty === 'intermediate' && "bg-yellow-50 text-yellow-700 border-yellow-200",
                      initialTopic?.difficulty === 'advanced' && "bg-red-50 text-red-700 border-red-200"
                    )}>
                      {initialTopic?.difficulty}
                    </Badge>
                  )}
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground/70 tracking-widest px-1">Service Status</Label>
                  <div className="flex items-center gap-4">
                    {isEdit ? (
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, isActive: !prev.isActive }))}
                        className={cn(
                          "relative w-14 h-8 rounded-full transition-all duration-300",
                          formData.isActive ? "bg-primary shadow-[0_0_15px_-5px_rgba(var(--primary),0.5)]" : "bg-muted"
                        )}
                      >
                        <span className={cn(
                          "absolute top-1.5 left-1.5 size-5 rounded-full bg-white shadow-md transition-all duration-300 transform",
                          formData.isActive ? "translate-x-6" : "translate-x-0"
                        )} />
                      </button>
                    ) : (
                      <Badge className={cn(
                        "py-1.5 px-4 text-sm font-bold uppercase",
                        initialTopic?.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      )}>
                        {initialTopic?.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    )}
                    <span className="text-xs font-bold text-muted-foreground uppercase">{formData.isActive ? "Visible in Library" : "Hidden from Users"}</span>
                  </div>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Content Breakdown Section */}
          <SectionCard title="Curated Topics & Content" icon={FolderIcon}>
            <div className="space-y-8">
              {/* Keywords */}
              <div className="space-y-4">
                <h4 className="text-[11px] font-black uppercase tracking-widest text-primary/80">Search Keywords</h4>
                {isEdit && (
                  <div className="flex gap-2 max-w-sm">
                    <Input
                      value={newKeyword}
                      onChange={e => setNewKeyword(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), (newKeyword.trim() && (setFormData(p => ({ ...p, keywords: [...(p.keywords || []), newKeyword.trim()] })), setNewKeyword(''))))}
                      placeholder="Add tag..."
                      className="bg-muted/10 h-10"
                    />
                    <Button
                      variant="outline"
                      onClick={() => (newKeyword.trim() && (setFormData(p => ({ ...p, keywords: [...(p.keywords || []), newKeyword.trim()] })), setNewKeyword('')))}
                    >Add</Button>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {(formData.keywords || []).map((kw) => (
                    <Badge key={`kw-${kw}`} variant="secondary" className="px-3 py-1 text-xs font-bold group border-transparent hover:border-primary/30 transition-all">
                      {kw}
                      {isEdit && <button onClick={() => setFormData(p => ({ ...p, keywords: (p.keywords || []).filter((k) => k !== kw) }))} className="ml-2 hover:text-destructive text-muted-foreground">×</button>}
                    </Badge>
                  ))}
                  {(formData.keywords?.length === 0 && !isEdit) && <span className="text-sm text-muted-foreground italic">No keywords assigned.</span>}
                </div>
              </div>

              {/* Discussion Questions */}
              <div className="space-y-4 pt-6 border-t border-border/40">
                <h4 className="text-[11px] font-black uppercase tracking-widest text-primary/80">Discussion Prompts</h4>
                <div className="space-y-3">
                  {(formData.questions || []).map((q, i) => (
                    <div key={`question-${i}`} className="group relative">
                      {isEdit ? (
                        <div className="flex gap-2">
                          <Textarea
                            value={q}
                            onChange={e => {
                              const next = [...(formData.questions || [])];
                              next[i] = e.target.value;
                              setFormData(p => ({ ...p, questions: next }));
                            }}
                            className="bg-muted/10 resize-none min-h-[60px]"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setFormData(p => ({ ...p, questions: (p.questions || []).filter((_, idx) => idx !== i) }))}
                            className="shrink-0 text-muted-foreground hover:text-destructive"
                          >
                            <HugeiconsIcon icon={Delete01Icon} className="size-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="p-4 bg-muted/20 border border-border/40 rounded-xl text-sm font-medium leading-relaxed hover:bg-muted/30 transition-all">
                          {q}
                        </div>
                      )}
                    </div>
                  ))}
                  {isEdit && (
                    <Button
                      variant="ghost"
                      className="w-full border-2 border-dashed border-border/60 h-14 text-muted-foreground hover:text-primary hover:border-primary/40 rounded-xl"
                      onClick={() => setFormData(p => ({ ...p, questions: [...(p.questions || []), ''] }))}
                    >
                      <HugeiconsIcon icon={Edit02Icon} className="size-4 mr-2" /> Add Prompt
                    </Button>
                  )}
                  {(formData.questions?.length === 0 && !isEdit) && <span className="text-sm text-muted-foreground italic">No discussion prompts available.</span>}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* ─── Sidebar (4 cols) ─── */}
        <div className="lg:col-span-4 space-y-8">
          {/* AI Generator Lab - ONLY IN EDIT/CREATE */}
          {isEdit && (
            <div className="relative p-6 rounded-3xl bg-indigo-600 shadow-2xl shadow-indigo-200 overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 transform scale-150 group-hover:rotate-12 transition-all duration-500">
                <HugeiconsIcon icon={SparklesIcon} className="size-24 text-white" />
              </div>

              <div className="relative z-10 space-y-5">
                <div className="flex items-center gap-3 text-white/90">
                  <div className="size-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <HugeiconsIcon icon={SparklesIcon} className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-white">AI Content Lab</h3>
                    <p className="text-[10px] font-bold text-white/60 uppercase">Automated Topic Planning</p>
                  </div>
                </div>

                <p className="text-sm font-medium text-white/80 leading-snug">
                  Generate high-quality topic names, descriptions, and keywords based on linked interests.
                </p>

                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || !formData.interestIds?.length}
                  className="w-full h-14 bg-white text-indigo-600 hover:bg-white/90 font-black uppercase tracking-widest text-xs gap-3 shadow-xl transition-all"
                >
                  {isGenerating ? (
                    <HugeiconsIcon icon={Loading03Icon} className="size-5 animate-spin" />
                  ) : (
                    <HugeiconsIcon icon={SparklesIcon} className="size-5" />
                  )}
                  {isGenerating ? 'Synthesizing...' : discardedTopicNames.length > 0 ? 'Remix Result' : 'Initiate Generation'}
                </Button>

                {!formData.interestIds?.length && (
                  <p className="text-[10px] text-center text-white/50 font-bold uppercase italic">Assign interests first to use AI</p>
                )}
              </div>
            </div>
          )}

          {/* Interests Card - COMPACT VERSION */}
          <Card className="rounded-3xl border-border/40 shadow-sm overflow-hidden">
            <CardHeader className="p-6 pb-2">
              <CardTitle className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center justify-between">
                Linked Interests
                {isEdit && <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black">{formData.interestIds?.length || 0}</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-2 space-y-4">
              <div className="flex flex-wrap gap-2">
                {allInterests.filter(i => formData.interestIds?.includes(i._id)).map(interest => (
                  <div
                    key={interest._id}
                    className={cn(
                      "flex items-center gap-2 pl-2 pr-1 py-1 rounded-xl bg-muted/30 border border-border/20 transition-all group",
                      isEdit && "hover:border-destructive/30 hover:bg-destructive/5"
                    )}
                  >
                    <span className="text-xl">{interest.icon}</span>
                    <span className="text-[11px] font-bold text-foreground/80">{interest.name}</span>
                    {isEdit && (
                      <button
                        onClick={() => setFormData(p => ({ ...p, interestIds: (p.interestIds || []).filter(id => id !== interest._id) }))}
                        className="ml-1 p-1 rounded-lg hover:bg-destructive hover:text-white transition-all"
                      >
                        <HugeiconsIcon icon={Cancel01Icon} className="size-3" />
                      </button>
                    )}
                  </div>
                ))}
                {(formData.interestIds?.length === 0) && (
                  <div className="w-full py-4 text-center border-2 border-dashed rounded-2xl text-muted-foreground/40 text-[11px] font-black uppercase">
                    No Interests Linked
                  </div>
                )}
              </div>

              {isEdit && (
                <div className="pt-4 border-t border-border/20">
                  <p className="text-[10px] font-black text-muted-foreground/40 uppercase mb-3 px-1">Quick Select (Temporary)</p>
                  <div className="flex flex-wrap gap-1.5 opacity-60 hover:opacity-100 transition-opacity">
                    {allInterests.filter(i => !formData.interestIds?.includes(i._id)).slice(0, 8).map(i => (
                      <button
                        key={i._id}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, interestIds: [...(p.interestIds || []), i._id] }))}
                        className="p-1 px-2 rounded-lg bg-muted/10 border border-border/10 text-[10px] font-bold flex items-center gap-1.5 hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-all"
                      >
                        <span>{i.icon}</span>
                        <span>{i.name}</span>
                      </button>
                    ))}
                    {allInterests.length > 8 && <span className="text-[10px] text-muted-foreground self-center">...</span>}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stats Card - VIEW MODE FOCUS */}
          <Card className="rounded-3xl border-border/40 shadow-sm">
            <CardHeader className="p-6">
              <CardTitle className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-[0.2em]">Usage Analytics</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-muted/20 border border-border/10 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground/70 uppercase">Total Usage</span>
                  <p className="text-2xl font-black text-foreground">{initialTopic?.usageCount || 0}</p>
                </div>
                <div className="p-4 rounded-2xl bg-muted/20 border border-border/10 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground/70 uppercase">Session Count</span>
                  <p className="text-2xl font-black text-foreground">{initialTopic?.sessionCount || 0}</p>
                </div>
              </div>
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-muted-foreground uppercase">Last Activity</span>
                  <span className="text-xs font-black text-foreground/80">
                    {initialTopic?.lastActivatedAsMainAt ? new Date(initialTopic.lastActivatedAsMainAt).toLocaleDateString() : 'Never'}
                  </span>
                </div>
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-muted-foreground uppercase">Growth Potential</span>
                  <div className="flex items-center gap-1 text-green-600 font-black text-xs">
                    <HugeiconsIcon icon={TrendingUp} className="size-3" />
                    Moderate
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Search Params Reader (requires Suspense boundary) ───────────────────────

function ExistingTopicPageWithParams({ topicId }: { topicId: Id<'topics'> }) {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get('mode') === 'edit' ? ('edit' as const) : ('view' as const);
  const topicResult = useQuery(api.topics.getWithRelationships, { id: topicId });
  const allInterests = useQuery(api.interests.list) || [];

  if (!topicResult) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="size-8 border-2 border-primary border-t-transparent animate-spin rounded-full" />
      </div>
    );
  }

  const topic = topicResult as (Topic & { interests: Interest[]; related: Topic[] });

  return (
    <TopicDashboard
      initialTopic={topic}
      allInterests={allInterests}
      mode={initialMode}
    />
  );
}

// ─── Route Entry Point ────────────────────────────────────────────────────────

export default function TopicPage() {
  const params = useParams();
  const topicId = params.topicId as string;
  const allInterests = useQuery(api.interests.list) || [];

  if (topicId === 'new') {
    return <TopicDashboard allInterests={allInterests} mode="create" />;
  }

  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[400px]"><div className="size-8 border-2 border-primary border-t-transparent animate-spin rounded-full" /></div>}>
      <ExistingTopicPageWithParams topicId={topicId as Id<'topics'>} />
    </Suspense>
  );
}
