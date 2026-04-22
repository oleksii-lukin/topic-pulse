'use client';

import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Brain02Icon, MoreVerticalIcon } from '@hugeicons/core-free-icons';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TranscriptionTab } from './TranscriptionTab';
import { TopicDetailsTab } from './TopicDetailsTab';

interface TopicIntelligenceSidebarProps {
  sessionId: string;
}

export function TopicIntelligenceSidebar({ sessionId }: TopicIntelligenceSidebarProps) {
  const [activeTab, setActiveTab] = useState<'transcription' | 'details'>('transcription');

  return (
    <aside className="hidden lg:flex w-[420px] bg-slate-900/60 backdrop-blur-xl flex-col border-l border-white/5 z-20 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/10 flex items-center justify-center border border-primary/20">
              <HugeiconsIcon icon={Brain02Icon} className="size-5 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-base tracking-tight">Topic Intelligence</h2>
              <span className="text-[9px] text-primary font-bold uppercase tracking-widest">AI Assisted</span>
            </div>
          </div>
          <button className="text-slate-500 hover:text-white transition-colors">
            <HugeiconsIcon icon={MoreVerticalIcon} className="size-4" />
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
        <div className="px-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="transcription" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Live Transcription
            </TabsTrigger>
            <TabsTrigger value="details" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Topic Details
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab Content */}
        <TabsContent value="transcription" className="flex-1 flex flex-col overflow-hidden data-[state=active]:flex min-h-0">
          <TranscriptionTab sessionId={sessionId} isLive={true} />
        </TabsContent>

        <TabsContent value="details" className="flex-1 flex flex-col overflow-hidden data-[state=active]:flex min-h-0">
          <TopicDetailsTab sessionId={sessionId} />
        </TabsContent>
      </Tabs>
    </aside>
  );
}

// Add scrollbar styles
const style = document.createElement('style');
style.textContent = `
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
`;
if (typeof document !== 'undefined') {
  document.head.appendChild(style);
}
          
