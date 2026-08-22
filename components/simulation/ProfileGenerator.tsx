'use client';

import { useState, useCallback } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { HugeiconsIcon } from '@hugeicons/react';
import { CheckmarkCircle01Icon } from '@hugeicons/core-free-icons';
import type { CandidateProfile } from './constants';
import { StatusBadge } from './utils';

export function ProfileGeneratorSection() {
  const [prompt, setPrompt] = useState('');
  const [promptId, setPromptId] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<CandidateProfile[] | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [regeneratingPromptId, setRegeneratingPromptId] = useState<string | null>(null);

  const approveProfiles = useMutation(api.botProfiles.approveBotProfiles);
  const discardPrompt = useMutation(api.botProfiles.discardGenerationPrompt);
  const prompts = useQuery(api.botProfiles.listGenerationPrompts);

  const handleReGenerate = useCallback((p: any) => {
    if (regeneratingPromptId === p._id) {
      setRegeneratingPromptId(null);
      setPrompt('');
    } else {
      setPrompt(p.prompt);
      setRegeneratingPromptId(p._id);
      setCandidates(null);
      setPromptId(null);
      setError('');
    }
  }, [regeneratingPromptId]);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setError('');
    try {
      const res = await fetch('/api/generate-bot-profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          ...(regeneratingPromptId ? { promptId: regeneratingPromptId } : {}),
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Generation failed');
      }
      const data = await res.json();
      setPromptId(data.promptId);
      setCandidates(data.candidates);
      setSelected(new Set(data.candidates.map((_: any, i: number) => i)));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGenerating(false);
    }
  }, [prompt, regeneratingPromptId]);

  const handleApprove = useCallback(async () => {
    if (!promptId || !candidates) return;
    const selectedProfiles = candidates.filter((_, i) => selected.has(i));
    if (selectedProfiles.length === 0) return;
    try {
      await approveProfiles({
        promptId: promptId as Id<'botGenerationPrompts'>,
        selectedProfiles,
      });
      setCandidates(null);
      setPromptId(null);
    } catch (e: any) {
      setError(e.message);
    }
  }, [promptId, candidates, selected, approveProfiles]);

  const handleDiscard = useCallback(async () => {
    if (!promptId) return;
    try {
      await discardPrompt({ promptId: promptId as Id<'botGenerationPrompts'> });
      setCandidates(null);
      setPromptId(null);
    } catch (e: any) {
      setError(e.message);
    }
  }, [promptId, discardPrompt]);

  const toggleSelected = (idx: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <div className="space-y-3">
          <Label htmlFor="prompt">Bot Description Prompt</Label>
          <Textarea
            id="prompt"
            placeholder='e.g. "generate 5 profiles for developers improving English for business, available once or twice in the evening"'
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            readOnly={!!regeneratingPromptId}
            className={regeneratingPromptId ? 'opacity-70 cursor-not-allowed' : ''}
          />
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          <div className="flex items-center gap-2">
            <Button onClick={handleGenerate} disabled={generating || !prompt.trim()}>
              {generating ? 'Generating...' : 'Generate Profiles'}
            </Button>
            {regeneratingPromptId && (
              <Badge variant="secondary" className="text-xs">
                Re-generating from past prompt
              </Badge>
            )}
          </div>
        </div>
      </Card>

      {candidates && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black uppercase tracking-tight">
              Candidate Profiles ({candidates.length})
            </h3>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerate}
              >
                Regenerate
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDiscard}
              >
                Discard
              </Button>
              <Button
                size="sm"
                onClick={handleApprove}
                disabled={selected.size === 0}
              >
                Approve Selected ({selected.size})
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {candidates.map((profile, idx) => (
              <Card
                key={idx}
                className={`p-4 cursor-pointer transition-colors ${
                  selected.has(idx) ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => toggleSelected(idx)}
              >
                <div className="flex items-start gap-3">
                  <div className="size-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold shrink-0">
                    {profile.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold truncate">{profile.name}</h4>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {profile.cefrLevel}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {profile.bio}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {profile.interests.map((int) => (
                        <Badge key={int} variant="secondary" className="text-[10px]">
                          {int}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <span>ELO: {profile.eloRating}</span>
                      <span>Rule: {profile.suggestedBehaviorRule}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-lg font-black uppercase tracking-tight">Prompt History</h3>
        {prompts === undefined ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : prompts.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
            <p className="text-sm text-muted-foreground">No generation prompts yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {prompts.map((p) => (
              <Card key={p._id} className={`p-3 ${regeneratingPromptId === p._id ? 'ring-2 ring-primary' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{p.prompt}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(p.createdAt).toLocaleString()} &middot; {p.approvedBotIds.length} approved
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <StatusBadge status={p.status} />
                    {p.approvedBotIds.length > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        {p.approvedBotIds.length} approved
                      </Badge>
                    )}
                    <Button
                      variant={regeneratingPromptId === p._id ? 'default' : 'outline'}
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => handleReGenerate(p)}
                    >
                      {regeneratingPromptId === p._id ? (
                        <HugeiconsIcon icon={CheckmarkCircle01Icon} className="size-4 mr-1" />
                      ) : (
                        'Re-generate'
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
