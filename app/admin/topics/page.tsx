'use client';

import { useState } from 'react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Add01Icon,
  Search01Icon,
  CheckCircle,
  XCircle,
  TrendingUp,
} from '@hugeicons/core-free-icons';

type Topic = Doc<'topics'>;
type Interest = Doc<'interests'>;

const getDifficultyColor = (difficulty?: string) => {
  switch (difficulty) {
    case 'beginner': return 'bg-green-100 text-green-800';
    case 'intermediate': return 'bg-yellow-100 text-yellow-800';
    case 'advanced': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

function TopicCard({
  topic,
  interests,
  onView,
}: {
  topic: Topic;
  interests: Interest[];
  onView: () => void;
}) {
  const topicInterests = interests.filter(i => topic.interestIds.includes(i._id));

  return (
    <Card
      className="hover:shadow-lg transition-all group cursor-pointer active:scale-[0.98]"
      onClick={onView}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{topic.icon || '📝'}</span>
            <div>
              <CardTitle className="text-lg font-bold">{topic.name}</CardTitle>
              <div className="flex flex-wrap gap-1 mt-1">
                {topicInterests.map(i => (
                  <Badge key={i._id} variant="secondary" className="text-[9px] px-1.5 py-0 uppercase font-black tracking-tight">
                    {i.name}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          {topic.isActive
            ? <HugeiconsIcon icon={CheckCircle} className="size-4 text-green-500" />
            : <HugeiconsIcon icon={XCircle} className="size-4 text-red-500" />}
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

export default function AdminTopicsPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInterestId, setSelectedInterestId] = useState<string>('all');

  const interests = useQuery(api.interests.list);
  const topics = useQuery(api.topics.list, {
    interestId: selectedInterestId === 'all' ? undefined : selectedInterestId as Id<'interests'>,
    activeOnly: false,
  });

  const filteredTopics = topics?.filter(topic =>
    topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    topic.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Topics Library</h1>
          <p className="text-muted-foreground">Manage conversation topics linked to Interests</p>
        </div>
        <Button onClick={() => router.push('/admin/topics/new')} className="flex items-center gap-2">
          <HugeiconsIcon icon={Add01Icon} className="size-4" />
          Create Topic
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <HugeiconsIcon icon={Search01Icon} className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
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

      {/* Topics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredTopics.map((topic) => (
          <TopicCard
            key={topic._id}
            topic={topic}
            interests={interests || []}
            onView={() => router.push(`/admin/topics/${topic._id}`)}
          />
        ))}
        {filteredTopics.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed rounded-xl text-muted-foreground">
            No topics found.
          </div>
        )}
      </div>
    </div>
  );
}
