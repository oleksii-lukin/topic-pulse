'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProfileGeneratorSection } from '@/components/simulation/ProfileGenerator';
import { RunControlsSection } from '@/components/simulation/RunControls';
import { RunHistorySection } from '@/components/simulation/RunHistory';
import { BotPoolSection } from '@/components/simulation/BotPool';
import { RuleManagerSection } from '@/components/simulation/RuleManager';

export default function SimulationPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase">
            Simulation Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage bot profiles, simulation runs, and behavior rules
          </p>
        </div>
      </div>

      <Tabs defaultValue="generator" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="generator">Profile Generator</TabsTrigger>
          <TabsTrigger value="controls">Run Controls</TabsTrigger>
          <TabsTrigger value="history">Run History</TabsTrigger>
          <TabsTrigger value="pool">Bot Pool</TabsTrigger>
          <TabsTrigger value="rules">Rule Manager</TabsTrigger>
        </TabsList>

        <TabsContent value="generator">
          <ProfileGeneratorSection />
        </TabsContent>
        <TabsContent value="controls">
          <RunControlsSection />
        </TabsContent>
        <TabsContent value="history">
          <RunHistorySection />
        </TabsContent>
        <TabsContent value="pool">
          <BotPoolSection />
        </TabsContent>
        <TabsContent value="rules">
          <RuleManagerSection />
        </TabsContent>
      </Tabs>
    </div>
  );
}
