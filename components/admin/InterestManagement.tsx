'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { FunctionArgs } from "convex/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Add01Icon,
  Edit02Icon,
  Delete02Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";

type Interest = Doc<"interests">;
type InterestWithChildren = Interest & { children: InterestWithChildren[] };

export function InterestManagement() {
  const interests = useQuery(api.interests.getHierarchical, { activeOnly: false });
  const allInterests = useQuery(api.interests.list);
  const [editingInterest, setEditingInterest] = useState<Interest | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const createInterest = useMutation(api.interests.create);
  const updateInterest = useMutation(api.interests.update);
  const removeInterest = useMutation(api.interests.remove);

  const handleCreate = async (data: InterestFormData) => {
    const { isActive, ...createArgs } = data;
    await createInterest(createArgs);
    setIsCreateDialogOpen(false);
  };

  const handleUpdate = async (data: InterestFormData) => {
    if (!editingInterest) return;
    await updateInterest({ id: editingInterest._id, ...data });
    setEditingInterest(null);
  };

  const handleDelete = async (id: Id<"interests">) => {
    if (confirm("Are you sure you want to delete this interest? All child associations will be removed.")) {
      await removeInterest({ id });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Manage Taxonomy</h2>
          <p className="text-muted-foreground text-sm">Define the hierarchical Interest tree that drives matching</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} className="flex items-center gap-2">
          <HugeiconsIcon icon={Add01Icon} className="size-4" />
          Add Interest
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {interests?.map((interest) => (
            <InterestTreeNode
              key={interest._id}
              interest={interest}
              onEdit={setEditingInterest}
              onDelete={handleDelete}
              level={0}
            />
          ))}
          {interests?.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed rounded-xl text-muted-foreground">
              No interests defined yet. Start by adding a top-level category.
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black">{allInterests?.length || 0}</div>
              <p className="text-xs text-muted-foreground">Total interests in taxonomy</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {(isCreateDialogOpen || editingInterest) && (
        <InterestFormDialog
          interest={editingInterest}
          allInterests={allInterests || []}
          onSubmit={editingInterest ? handleUpdate : handleCreate}
          onCancel={() => {
            setIsCreateDialogOpen(false);
            setEditingInterest(null);
          }}
        />
      )}
    </div>
  );
}

function InterestTreeNode({ interest, onEdit, onDelete, level }: {
  interest: InterestWithChildren;
  onEdit: (i: Interest) => void;
  onDelete: (id: Id<"interests">) => void;
  level: number;
}) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className={`${level > 0 ? 'ml-6 mt-2' : ''}`}>
      <div className={`p-4 border rounded-lg flex items-center justify-between bg-background hover:bg-muted/30 transition-colors ${level === 0 ? 'border-primary/20 shadow-sm' : ''
        }`}>
        <div className="flex items-center gap-3">
          {interest.children.length > 0 && (
            <button onClick={() => setIsExpanded(!isExpanded)} className="text-muted-foreground hover:text-foreground">
              <HugeiconsIcon icon={ArrowRight01Icon} className={`size-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            </button>
          )}
          <span className="text-xl">{interest.icon || '📁'}</span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold">{interest.name}</span>
              <Badge variant="outline" className="text-[10px] lowercase">{interest.slug}</Badge>
              {!interest.isActive && <Badge variant="destructive" className="text-[8px]">inactive</Badge>}
            </div>
            {interest.description && <p className="text-xs text-muted-foreground line-clamp-1">{interest.description}</p>}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => onEdit(interest)}>
            <HugeiconsIcon icon={Edit02Icon} className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onDelete(interest._id)} className="text-destructive">
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
          </Button>
        </div>
      </div>
      {isExpanded && interest.children.length > 0 && (
        <div className="border-l-2 border-muted ml-2 pb-1">
          {interest.children.map(child => (
            <InterestTreeNode key={child._id} interest={child} onEdit={onEdit} onDelete={onDelete} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

interface InterestFormData {
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  isActive: boolean;
  parentInterestIds?: Id<"interests">[];
  relatedInterestIds?: Id<"interests">[];
}

function InterestFormDialog({
  interest, allInterests, onSubmit, onCancel
}: {
  interest: Interest | null;
  allInterests: Interest[];
  onSubmit: (data: InterestFormData) => Promise<void>;
  onCancel: () => void
}) {
  const [formData, setFormData] = useState<InterestFormData>({
    name: interest?.name || '',
    slug: interest?.slug || '',
    description: interest?.description || '',
    icon: interest?.icon || '',
    isActive: interest?.isActive ?? true,
    parentInterestIds: interest?.parentInterestIds || [],
    relatedInterestIds: interest?.relatedInterestIds || [],
  });

  useEffect(() => {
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
      <Card
        className="max-w-md w-full shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <CardHeader>
          <CardTitle>{interest ? 'Edit Interest' : 'New Interest'}</CardTitle>
          <CardDescription>Define a category in your topic taxonomy.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Technology" />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} placeholder="tech" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Icon (Emoji)</Label>
            <Input value={formData.icon} onChange={e => setFormData({ ...formData, icon: e.target.value })} placeholder="💻" />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Everything related to tech..." />
          </div>
          <div className="space-y-2">
            <Label>Parent Interest (Optional)</Label>
            <Select
              value={formData.parentInterestIds?.[0] || 'none'}
              onValueChange={val => setFormData({ ...formData, parentInterestIds: val === 'none' ? [] : [val as Id<"interests">] })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Root Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None (Root)</SelectItem>
                {allInterests.filter((i: Interest) => i._id !== interest?._id).map((i: Interest) => (
                  <SelectItem key={i._id} value={i._id}>{i.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} id="active-check" />
            <Label htmlFor="active-check">Active and visible to users</Label>
          </div>
        </CardContent>
        <div className="flex justify-end gap-3 p-6 border-t bg-muted/20">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button onClick={() => onSubmit(formData)}>{interest ? 'Update' : 'Create'}</Button>
        </div>
      </Card>
    </div>
  );
}
