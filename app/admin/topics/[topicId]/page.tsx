'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft01Icon,
  Edit02Icon,
  FolderIcon,
  Link01Icon,
  Book01Icon,
  HelpCircleIcon,
  ListChecks,
  TrendingUp,
  EyeIcon,
  Delete01Icon,
  CheckCircle,
} from "@hugeicons/core-free-icons";
import { Doc } from '@/convex/_generated/dataModel';
import { useState } from 'react';

interface TopicWithRelationships extends Doc<"topics"> {
  parent?: Doc<"topics">;
  parents?: Doc<"topics">[];
  children?: Doc<"topics">[];
  related?: Doc<"topics">[];
}

export default function TopicFocusPage() {
  const params = useParams();
  const router = useRouter();
  const topicId = params.topicId as Id<'topics'>;
  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormDataState, setEditFormDataState] = useState<Partial<Doc<'topics'>> | null>(null);
  const [newKeyword, setNewKeyword] = useState('');
  const [newVocabulary, setNewVocabulary] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [newOption, setNewOption] = useState('');

  const topicWithRelationships = useQuery(api.topics.getWithRelationships, { id: topicId });
  const updateTopic = useMutation(api.topics.update);
  const deleteTopic = useMutation(api.topics.remove);
  const categories = useQuery(api.topics.getCategories);

  if (!topicWithRelationships) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-muted-foreground">Topic not found</p>
          <Button 
            variant="outline" 
            onClick={() => router.push('/admin/topics')}
            className="mt-4"
          >
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const editFormData = editFormDataState || topicWithRelationships;

  const handleEditTopic = () => {
    setIsEditMode(true);
    setEditFormDataState(topic);
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditFormDataState(null);
  };

  const handleSaveTopic = async () => {
    if (!editFormData) return;
    
    try {
      await updateTopic({ id: topic._id, ...editFormData });
      setIsEditMode(false);
      setEditFormDataState(null);
    } catch (error) {
      console.error('Failed to update topic:', error);
    }
  };

  const handleDeleteTopic = async () => {
    try {
      await deleteTopic({ id: topic._id });
      router.push('/admin/topics');
    } catch (error) {
      console.error('Failed to delete topic:', error);
    }
  };

  const addToArray = (field: keyof Doc<'topics'>, value: string, setValue: (val: string) => void) => {
    if (value.trim() && editFormData) {
      setEditFormDataState(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          [field]: [...(prev[field] as string[] || []), value.trim()]
        };
      });
      setValue('');
    }
  };

  const removeFromArray = (field: keyof Doc<'topics'>, index: number) => {
    if (editFormData) {
      setEditFormDataState(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          [field]: (prev[field] as string[] || []).filter((_, i) => i !== index)
        };
      });
    }
  };

  const topic = topicWithRelationships as TopicWithRelationships;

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
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          onClick={() => router.push('/admin/topics')}
          className="flex items-center gap-2"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
          Back to Topics
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            {topic.icon && <span className="text-3xl">{topic.icon}</span>}
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{topic.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                {topic.category && <Badge variant="secondary">{topic.category}</Badge>}
                <Badge className={getDifficultyColor(topic.difficulty)}>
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
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="flex items-center gap-2"
            onClick={isEditMode ? handleCancelEdit : handleEditTopic}
          >
            <HugeiconsIcon icon={Edit02Icon} className="size-4" />
            {isEditMode ? 'Cancel' : 'Edit Topic'}
          </Button>
          {isEditMode && (
            <Button 
              onClick={handleSaveTopic}
              className="flex items-center gap-2"
            >
              <HugeiconsIcon icon={CheckCircle} className="size-4" />
              Save
            </Button>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button 
                variant="destructive" 
                className="flex items-center gap-2"
              >
                <HugeiconsIcon icon={Delete01Icon} className="size-4" />
                Delete Topic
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
                  onClick={handleDeleteTopic}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Parent Topics Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HugeiconsIcon icon={FolderIcon} className="size-5" />
            Parent Topics
            {topic.parents && topic.parents.length > 0 && (
              <Badge variant="secondary">{topic.parents.length}</Badge>
            )}
          </CardTitle>
          <CardDescription>
            Topics that this topic builds upon or is related to
          </CardDescription>
        </CardHeader>
        <CardContent>
          {topic.parents && topic.parents.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {topic.parents.map((parent) => (
                <Card 
                  key={parent._id} 
                  className="hover:shadow-md transition-shadow cursor-pointer hover:bg-muted/50"
                  onClick={() => router.push(`/admin/topics/${parent._id}`)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      {parent.icon && <span className="text-xl">{parent.icon}</span>}
                      <div className="flex-1">
                        <CardTitle className="text-base">{parent.name}</CardTitle>
                        {parent.category && (
                          <Badge variant="outline" className="text-xs mt-1">
                            {parent.category}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {parent.description && (
                      <CardDescription className="line-clamp-2 text-sm">
                        {parent.description}
                      </CardDescription>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {parent.difficulty && (
                          <Badge className={getDifficultyColor(parent.difficulty)}>
                            {parent.difficulty}
                          </Badge>
                        )}
                        <span className="flex items-center gap-1">
                          <HugeiconsIcon icon={TrendingUp} className="size-3" />
                          {parent.usageCount}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/admin/topics/${parent._id}`);
                        }}
                        className="flex items-center gap-1"
                      >
                        <HugeiconsIcon icon={EyeIcon} className="size-3" />
                        View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : topic.parent ? (
            // Fallback for single parent
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              <Card 
                className="hover:shadow-md transition-shadow cursor-pointer hover:bg-muted/50"
                onClick={() => router.push(`/admin/topics/${topic.parent!._id}`)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    {topic.parent.icon && <span className="text-xl">{topic.parent.icon}</span>}
                    <div className="flex-1">
                      <CardTitle className="text-base">{topic.parent.name}</CardTitle>
                      {topic.parent.category && (
                        <Badge variant="outline" className="text-xs mt-1">
                          {topic.parent.category}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {topic.parent.description && (
                    <CardDescription className="line-clamp-2 text-sm">
                      {topic.parent.description}
                    </CardDescription>
                  )}
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {topic.parent.difficulty && (
                        <Badge className={getDifficultyColor(topic.parent.difficulty)}>
                          {topic.parent.difficulty}
                        </Badge>
                      )}
                      <span className="flex items-center gap-1">
                        <HugeiconsIcon icon={TrendingUp} className="size-3" />
                        {topic.parent.usageCount}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/admin/topics/${topic.parent!._id}`);
                      }}
                      className="flex items-center gap-1"
                    >
                      <HugeiconsIcon icon={EyeIcon} className="size-3" />
                      View
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No parent topics</p>
          )}
        </CardContent>
      </Card>

      {/* Main Topic Content */}
      <Card>
        <CardHeader>
          <CardTitle>Topic Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {isEditMode && editFormData ? (
            // Edit Form
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="name">Topic Name</Label>
                  <Input
                    id="name"
                    value={editFormData.name || ''}
                    onChange={(e) => setEditFormDataState(prev => prev ? { ...prev, name: e.target.value } : null)}
                  />
                </div>
                
                <div className="md:col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={editFormData.description || ''}
                    onChange={(e) => setEditFormDataState(prev => prev ? { ...prev, description: e.target.value } : null)}
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="icon">Icon (Emoji)</Label>
                  <Input
                    id="icon"
                    value={editFormData.icon || ''}
                    onChange={(e) => setEditFormDataState(prev => prev ? { ...prev, icon: e.target.value } : null)}
                  />
                </div>

                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={editFormData.category || ''}
                    onValueChange={(value) => setEditFormDataState(prev => prev ? { ...prev, category: value } : null)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((category) => (
                        <SelectItem key={category} value={category || ''}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select
                    value={editFormData.difficulty || 'beginner'}
                    onValueChange={(value) => setEditFormDataState(prev => prev ? { ...prev, difficulty: value } : null)}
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
                    checked={editFormData.isActive ?? true}
                    onChange={(e) => setEditFormDataState(prev => prev ? { ...prev, isActive: e.target.checked } : null)}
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
                  {editFormData.keywords?.map((keyword, index) => (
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
                  {editFormData.vocabulary?.map((term, index) => (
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
                  {editFormData.questions?.map((question, index) => (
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
                  {editFormData.options?.map((option, index) => (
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
            </div>
          ) : (
            // View Mode
            <>
          {topic.description && (
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{topic.description}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Keywords */}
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

            {/* Vocabulary */}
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

          {/* Related Topics */}
          {topic.related && topic.related.length > 0 && (
            <div>
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <HugeiconsIcon icon={Link01Icon} className="size-4" />
                Related Topics
              </h3>
              <div className="flex flex-wrap gap-1">
                {topic.related.map((related) => (
                  <Badge 
                    key={related._id} 
                    variant="outline"
                    className="cursor-pointer hover:bg-muted"
                    onClick={() => router.push(`/admin/topics/${related._id}`)}
                  >
                    {related.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Questions */}
          {topic.questions.length > 0 && (
            <div>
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
            <div>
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
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Usage Count: <strong>{topic.usageCount}</strong></span>
              <span>Status: <strong>{topic.isActive ? 'Active' : 'Inactive'}</strong></span>
            </div>
          </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Child Topics Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HugeiconsIcon icon={FolderIcon} className="size-5" />
            Child Topics
            {topic.children && topic.children.length > 0 && (
              <Badge variant="secondary">{topic.children.length}</Badge>
            )}
          </CardTitle>
          <CardDescription>
            Topics that build upon this topic
          </CardDescription>
        </CardHeader>
        <CardContent>
          {topic.children && topic.children.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {topic.children.map((child) => (
                <Card 
                  key={child._id} 
                  className="hover:shadow-md transition-shadow cursor-pointer hover:bg-muted/50"
                  onClick={() => router.push(`/admin/topics/${child._id}`)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      {child.icon && <span className="text-xl">{child.icon}</span>}
                      <div className="flex-1">
                        <CardTitle className="text-base">{child.name}</CardTitle>
                        {child.category && (
                          <Badge variant="outline" className="text-xs mt-1">
                            {child.category}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {child.description && (
                      <CardDescription className="line-clamp-2 text-sm">
                        {child.description}
                      </CardDescription>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {child.difficulty && (
                          <Badge className={getDifficultyColor(child.difficulty)}>
                            {child.difficulty}
                          </Badge>
                        )}
                        <span className="flex items-center gap-1">
                          <HugeiconsIcon icon={TrendingUp} className="size-3" />
                          {child.usageCount}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/admin/topics/${child._id}`);
                        }}
                        className="flex items-center gap-1"
                      >
                        <HugeiconsIcon icon={EyeIcon} className="size-3" />
                        View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No child topics</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
