'use client';

import { useState, useCallback } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  PlusSignCircleIcon,
  Delete02Icon,
  SparklesIcon,
  Edit02Icon,
  Copy01Icon,
} from '@hugeicons/core-free-icons';
import { StatusBadge } from './utils';

export function RuleManagerSection() {
  const rules = useQuery(api.botProfiles.listRules);
  const createRule = useMutation(api.botProfiles.createRule);
  const updateRule = useMutation(api.botProfiles.updateRule);
  const deleteRule = useMutation(api.botProfiles.deleteRule);
  const seedBuiltInRules = useMutation(api.botProfiles.seedBuiltInRules);

  const [showForm, setShowForm] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [showAiInput, setShowAiInput] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [ruleType, setRuleType] = useState<'rrule' | 'periodic' | 'always_available'>('rrule');
  const [rrule, setRrule] = useState('');
  const [joinProbability, setJoinProbability] = useState('');

  const resetForm = useCallback(() => {
    setName('');
    setDescription('');
    setRuleType('rrule');
    setRrule('');
    setJoinProbability('');
    setEditingRuleId(null);
    setShowForm(false);
  }, []);

  const handleCreate = useCallback(async () => {
    if (!name.trim()) return;
    try {
      const params: any = { type: ruleType };
      if (ruleType === 'rrule') {
        params.rrule = rrule || undefined;
        if (joinProbability) params.joinProbability = parseFloat(joinProbability);
      }
      if (ruleType === 'periodic') {
        params.sessionsBeforeBreak = 2;
        params.offlineMinutes = 30;
      }
      if (editingRuleId) {
        await updateRule({ ruleId: editingRuleId as Id<'botBehaviorRules'>, name, description, parameters: params });
      } else {
        await createRule({ name, description, parameters: params });
      }
      resetForm();
    } catch (e: any) {
      console.error('Failed to save rule:', e);
    }
  }, [name, description, ruleType, rrule, joinProbability, editingRuleId, createRule, updateRule, resetForm]);

  const handleEdit = useCallback((rule: any) => {
    setName(rule.name);
    setDescription(rule.description);
    setRuleType(rule.parameters.type);
    setRrule(rule.parameters.rrule || '');
    setJoinProbability(rule.parameters.joinProbability !== undefined ? String(rule.parameters.joinProbability) : '');
    setEditingRuleId(rule._id);
    setShowForm(true);
    setShowAiInput(false);
  }, []);

  const handleClone = useCallback((rule: any) => {
    setName(`${rule.name} (clone)`);
    setDescription(rule.description);
    setRuleType(rule.parameters.type);
    setRrule(rule.parameters.rrule || '');
    setJoinProbability(rule.parameters.joinProbability !== undefined ? String(rule.parameters.joinProbability) : '');
    setEditingRuleId(null);
    setShowForm(true);
    setShowAiInput(false);
  }, []);

  const handleDelete = useCallback(
    async (ruleId: Id<'botBehaviorRules'>) => {
      try {
        await deleteRule({ ruleId });
      } catch (e: any) {
        console.error('Failed to delete rule:', e);
      }
    },
    [deleteRule]
  );

  const rulesSeeded = rules?.some((r) => r.isBuiltIn) ?? false;

  const handleSeed = useCallback(async () => {
    setSeeding(true);
    try {
      await seedBuiltInRules();
    } catch (e: any) {
      console.error('Failed to seed rules:', e);
    } finally {
      setSeeding(false);
    }
  }, [seedBuiltInRules]);

  const handleAiGenerate = useCallback(async () => {
    if (!aiPrompt.trim()) return;
    setAiGenerating(true);
    setAiError('');
    try {
      const res = await fetch('/api/generate-rule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Generation failed');
      }
      const data = await res.json();
      await createRule({
        name: data.rule.name || 'Untitled Rule',
        description: data.rule.description || aiPrompt,
        parameters: data.rule.parameters,
      });
      setAiPrompt('');
      setShowAiInput(false);
    } catch (e: any) {
      setAiError(e.message);
    } finally {
      setAiGenerating(false);
    }
  }, [aiPrompt, createRule]);

  if (rules === undefined) {
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black uppercase tracking-tight">
          Behavior Rules ({rules.length})
        </h3>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleSeed}
            disabled={rulesSeeded || seeding}
          >
            <HugeiconsIcon icon={SparklesIcon} className="size-4 mr-1" />
            {seeding ? 'Seeding...' : 'Seed Default Rules'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => { setShowAiInput(!showAiInput); setShowForm(false); setEditingRuleId(null); }}
          >
            <HugeiconsIcon icon={SparklesIcon} className="size-4 mr-1" />
            AI Generate
          </Button>
          <Button size="sm" onClick={() => { resetForm(); setShowForm(!showForm); setShowAiInput(false); }}>
            <HugeiconsIcon icon={PlusSignCircleIcon} className="size-4 mr-1" />
            New Rule
          </Button>
        </div>
      </div>

      {showAiInput && (
        <Card className="p-4">
          <div className="space-y-3">
            <Label htmlFor="ai-prompt">Describe the rule you want to create</Label>
            <Textarea
              id="ai-prompt"
              placeholder='e.g. "a rule for bots that join 3 sessions on Saturday mornings then go offline for 2 hours"'
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              rows={2}
            />
            {aiError && (
              <p className="text-sm text-destructive">{aiError}</p>
            )}
            <Button onClick={handleAiGenerate} disabled={aiGenerating || !aiPrompt.trim()}>
              {aiGenerating ? 'Generating...' : 'Generate & Create Rule'}
            </Button>
          </div>
        </Card>
      )}

      {showForm && (
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rule-name">Name</Label>
              <Input
                id="rule-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Occasional Learner"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rule-type">Type</Label>
              <Select
                value={ruleType}
                onValueChange={(v) =>
                  setRuleType(v as 'rrule' | 'periodic' | 'always_available')
                }
              >
                <SelectTrigger id="rule-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rrule">RRule (Calendar)</SelectItem>
                  <SelectItem value="periodic">Periodic (Rapid Cycle)</SelectItem>
                  <SelectItem value="always_available">
                    Always Available (Manual)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="rule-desc">Description</Label>
              <Input
                id="rule-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the rule's behavior pattern"
              />
            </div>
            {ruleType === 'rrule' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="rule-rrule">RRule String</Label>
                  <Input
                    id="rule-rrule"
                    value={rrule}
                    onChange={(e) => setRrule(e.target.value)}
                    placeholder="FREQ=WEEKLY;BYDAY=MO,TU;BYHOUR=18"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rule-prob">Join Probability (0.0–1.0)</Label>
                  <Input
                    id="rule-prob"
                    type="number"
                    min={0}
                    max={1}
                    step={0.1}
                    value={joinProbability}
                    onChange={(e) => setJoinProbability(e.target.value)}
                    placeholder="1.0 (always)"
                  />
                </div>
              </>
            )}
          </div>
          <div className="flex gap-2 mt-4">
            <Button onClick={handleCreate} disabled={!name.trim()}>
              {editingRuleId ? 'Update Rule' : 'Create Rule'}
            </Button>
            <Button
              variant="outline"
              onClick={resetForm}
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}

      <div className="space-y-2">
        {rules.map((rule) => (
          <Card key={rule._id} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold">{rule.name}</h4>
                  {rule.isBuiltIn && (
                    <Badge variant="secondary" className="text-[10px]">
                      Built-in
                    </Badge>
                  )}
                  <StatusBadge status={rule.parameters.type} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {rule.description}
                </p>
                {rule.parameters.rrule && (
                  <p className="text-xs font-mono text-muted-foreground mt-1">
                    {rule.parameters.rrule}
                    {rule.parameters.joinProbability !== undefined &&
                      ` (p=${rule.parameters.joinProbability})`}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {rule.isBuiltIn ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleClone(rule)}
                    title="Clone this built-in rule"
                  >
                    <HugeiconsIcon icon={Copy01Icon} className="size-4" />
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(rule)}
                      title="Edit rule"
                    >
                      <HugeiconsIcon icon={Edit02Icon} className="size-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(rule._id)}
                      title="Delete rule"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
