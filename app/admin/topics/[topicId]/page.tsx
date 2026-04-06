'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id, Doc } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft01Icon,
  Edit02Icon,
  Delete01Icon,
  FolderIcon,
} from "@hugeicons/core-free-icons";
import { useState } from 'react';

type Topic = Doc<"topics">;
type Interest = Doc<"interests">;

export default function TopicFocusPage() {
  const params = useParams();
  const router = useRouter();
  const topicId = params.topicId as Id<'topics'>;
  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState<Partial<Topic> | null>(null);

  const topicResult = useQuery(api.topics.getWithRelationships, { id: topicId });
  const allInterests = useQuery(api.interests.list) || [];
  const updateTopic = useMutation(api.topics.update);
  const deleteTopic = useMutation(api.topics.remove);

  if (!topicResult) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="size-8 border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const topic = topicResult as (Topic & { interests: Interest[], related: Topic[] });

  const handleEdit = () => {
    setIsEditMode(true);
    setEditFormData({ ...topic });
  };

  const handleSave = async () => {
    if (!editFormData) return;
    try {
      await updateTopic({ id: topic._id, ...editFormData });
      setIsEditMode(false);
      setEditFormData(null);
    } catch (error) {
      console.error('Failed to update topic:', error);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTopic({ id: topic._id });
      router.push('/admin/topics');
    } catch (error) {
      console.error('Failed to delete topic:', error);
    }
  };

  const toggleInterest = (interestId: Id<'interests'>) => {
    if (!editFormData) return;
    const current = editFormData.interestIds || [];
    const next = current.includes(interestId)
      ? current.filter(id => id !== interestId)
      : [...current, interestId];
    setEditFormData({ ...editFormData, interestIds: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push('/admin/topics')}>
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4 mr-2" /> Back
          </Button>
          <div className="flex items-center gap-3">
            <span className="text-4xl">{topic.icon || '📝'}</span>
            <div>
              <h1 className="text-3xl font-black uppercase tracking-tight">{topic.name}</h1>
              <div className="flex gap-1 mt-1">
                {topic.interests.map(i => (
                  <Badge key={i._id} variant="secondary" className="text-[10px] font-black uppercase">{i.name}</Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {isEditMode ? (
            <>
              <Button variant="ghost" onClick={() => setIsEditMode(false)}>Cancel</Button>
              <Button onClick={handleSave} className="font-black">Save Changes</Button>
            </>
          ) : (
            <Button onClick={handleEdit} className="flex items-center gap-2">
              <HugeiconsIcon icon={Edit02Icon} className="size-4" /> Edit
            </Button>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="icon">
                <HugeiconsIcon icon={Delete01Icon} className="size-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Topic?</AlertDialogTitle>
                <AlertDialogDescription>This will permanently remove this topic from the library.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase text-muted-foreground">General Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {isEditMode && editFormData ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Topic Name</Label>
                    <Input value={editFormData.name} onChange={e => setEditFormData({ ...editFormData, name: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea value={editFormData.description} onChange={e => setEditFormData({ ...editFormData, description: e.target.value })} rows={4} />
                  </div>
                  <div className="space-y-2">
                    <Label>Linked Interests</Label>
                    <div className="flex flex-wrap gap-2 p-3 border rounded-lg bg-muted/20">
                      {allInterests.map(interest => (
                        <button
                          key={interest._id}
                          type="button"
                          onClick={() => toggleInterest(interest._id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${editFormData.interestIds?.includes(interest._id)
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-background text-muted-foreground border-border'
                            }`}
                        >
                          {interest.icon} {interest.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-lg leading-relaxed">{topic.description}</p>
                  <div className="flex items-center gap-6 pt-4 border-t">
                    <div>
                      <p className="text-[10px] font-black uppercase text-muted-foreground">Difficulty</p>
                      <Badge variant="outline" className="capitalize mt-1">{topic.difficulty}</Badge>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-muted-foreground">Status</p>
                      <Badge className={topic.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                        {topic.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase text-muted-foreground">Content Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-primary mb-3">Keywords</h4>
                <div className="flex flex-wrap gap-2">
                  {topic.keywords.map((kw, i) => <Badge key={i} variant="secondary" className="font-bold">{kw}</Badge>)}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-primary mb-3">Discussion Questions</h4>
                <div className="space-y-2">
                  {topic.questions.map((q, i) => (
                    <div key={i} className="p-3 bg-muted/30 border border-border/50 rounded-lg text-sm">{q}</div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase text-muted-foreground">Usage Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-xs font-bold text-muted-foreground">Total Sessions</span>
                <span className="font-black text-xl">{topic.usageCount}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-xs font-bold text-muted-foreground">Last Activated (Main)</span>
                <span className="text-xs font-medium">{topic.lastActivatedAsMainAt ? new Date(topic.lastActivatedAsMainAt).toLocaleDateString() : 'Never'}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase text-muted-foreground flex items-center gap-2">
                <HugeiconsIcon icon={FolderIcon} className="size-4" />
                Interests Association
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topic.interests.map(interest => (
                <div key={interest._id} className="flex items-center gap-3 p-2 border rounded-lg bg-muted/10">
                  <span className="text-xl">{interest.icon}</span>
                  <span className="text-sm font-bold">{interest.name}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
