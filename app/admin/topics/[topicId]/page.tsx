'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
} from "@hugeicons/core-free-icons";
import { Doc } from '@/convex/_generated/dataModel';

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

  const topicWithRelationships = useQuery(api.topics.getWithRelationships, { id: topicId });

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
        <Button variant="outline" className="flex items-center gap-2">
          <HugeiconsIcon icon={Edit02Icon} className="size-4" />
          Edit Topic
        </Button>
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
