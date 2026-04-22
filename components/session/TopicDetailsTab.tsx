'use client';

import { HugeiconsIcon } from '@hugeicons/react';
import { VolumeUpIcon, VolumeLowIcon, ArrowUp01Icon, BookOpen01Icon, Idea01Icon } from '@hugeicons/core-free-icons';
import { CollapsibleSection } from './CollapsibleSection';

interface TopicDetailsTabProps {
  sessionId: string;
  topicData?: {
    iceBreakers: string[];
    vocabulary: Array<{
      term: string;
      definition: string;
      level: string;
    }>;
    tips: string[];
    resources: Array<{
      title: string;
      description: string;
      type: 'guide' | 'practice' | 'insights';
    }>;
  };
}

export function TopicDetailsTab({ sessionId, topicData }: TopicDetailsTabProps) {
  // Default topic data for voice acting & AI
  const defaultTopicData = {
    iceBreakers: [
      "What's your favorite aspect of voice acting technology?",
      "How do you think AI will change the voice acting industry?",
      "Have you ever worked with synthesized voices before?",
      "What makes a voice performance authentic vs. artificial?",
      "How do you feel about AI replacing human voice actors?",
    ],
    vocabulary: [
      {
        term: "Deepfake",
        definition: "Artificially generated or manipulated audio",
        level: "B2",
      },
      {
        term: "Synthesized",
        definition: "Computer-generated speech",
        level: "B1",
      },
      {
        term: "Authenticity",
        definition: "Genuine vs. artificial voice detection",
        level: "C1",
      },
      {
        term: "Seiyuu",
        definition: "Japanese voice actor/actress",
        level: "A2",
      },
      {
        term: "Phonetics",
        definition: "Study of speech sounds and articulation",
        level: "B2",
      },
    ],
    tips: [
      "Use natural pauses - Don't rush your responses. Take time to think before speaking.",
      "Ask follow-up questions - Build on what your partner says to show engagement.",
      "Use 'From my perspective...' - Express opinions naturally.",
      "Emphasize key terms - Stress important vocabulary with intonation.",
      "Practice active listening - Show you're engaged with verbal and non-verbal cues.",
      "Use appropriate register - Match formality level to the conversation context.",
    ],
    resources: [
      {
        title: "Voice Acting Guide",
        description: "Professional techniques and best practices",
        type: "guide" as const,
      },
      {
        title: "Pronunciation Practice",
        description: "IPA and phonetic guides",
        type: "practice" as const,
      },
      {
        title: "Industry Insights",
        description: "Trends and market analysis",
        type: "insights" as const,
      },
      {
        title: "AI Voice Technology",
        description: "Understanding synthetic speech generation",
        type: "guide" as const,
      },
    ],
  };

  const data = topicData || defaultTopicData;

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'A2': return 'bg-green-500/20 text-green-300';
      case 'B1': return 'bg-blue-500/20 text-blue-300';
      case 'B2': return 'bg-purple-500/20 text-purple-300';
      case 'C1': return 'bg-orange-500/20 text-orange-300';
      default: return 'bg-slate-500/20 text-slate-300';
    }
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'guide': return BookOpen01Icon;
      case 'practice': return VolumeLowIcon;
      case 'insights': return ArrowUp01Icon;
      default: return Idea01Icon;
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden min-h-0">
      {/* Topic Details with Collapsible Sections */}
      <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-4">
        {/* Ice-Breaking Questions */}
        <CollapsibleSection title="Ice-Breaking Questions" defaultExpanded={true}>
          <div className="space-y-3">
            {data.iceBreakers.map((question, index) => (
              <div key={index} className="p-3 bg-slate-800/50 rounded-none border border-slate-700 hover:border-slate-600 transition-colors">
                <p className="text-sm text-slate-300">{question}</p>
              </div>
            ))}
          </div>
        </CollapsibleSection>

        {/* Vocabulary */}
        <CollapsibleSection title="Vocabulary" defaultExpanded={true}>
          <div className="space-y-3">
            {data.vocabulary.map((item, index) => (
              <div key={index} className="p-3 bg-slate-800/50 rounded-none border border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-200">{item.term}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-none ${getLevelColor(item.level)}`}>
                    {item.level}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{item.definition}</p>
              </div>
            ))}
          </div>
        </CollapsibleSection>

        {/* Speaking Tips */}
        <CollapsibleSection title="Speaking Tips" defaultExpanded={false}>
          <div className="space-y-3">
            {data.tips.map((tip, index) => (
              <div key={index} className="p-3 bg-slate-800/50 rounded-none border border-slate-700">
                <p className="text-sm text-slate-300">
                  <strong>{tip.split(' - ')[0]} -</strong> {tip.split(' - ')[1]}
                </p>
              </div>
            ))}
          </div>
        </CollapsibleSection>

        {/* Resources */}
        <CollapsibleSection title="Resources" defaultExpanded={false}>
          <div className="space-y-3">
            {data.resources.map((resource, index) => {
              const IconComponent = getResourceIcon(resource.type);
              return (
                <div key={index} className="p-3 bg-slate-800/50 rounded-none border border-slate-700">
                  <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={IconComponent} className="size-4 text-slate-400" />
                    <span className="text-sm font-semibold text-slate-200">{resource.title}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{resource.description}</p>
                </div>
              );
            })}
          </div>
        </CollapsibleSection>

        {/* Topic Context */}
        <CollapsibleSection title="Topic Context" defaultExpanded={false}>
          <div className="p-4 bg-slate-800/30 rounded-none border border-slate-700">
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-200 mb-1">Discussion Focus</h4>
                <p className="text-xs text-slate-400">
                  This session explores the intersection of artificial intelligence and voice acting. 
                  We'll examine how AI-generated voices are changing the industry, the ethical considerations 
                  around synthetic speech, and what makes human voice performances unique.
                </p>
              </div>
              
              <div>
                <h4 className="text-sm font-semibold text-slate-200 mb-1">Key Discussion Points</h4>
                <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                  <li>Technical aspects of voice synthesis</li>
                  <li>Emotional authenticity in AI voices</li>
                  <li>Industry impact and job security</li>
                  <li>Cultural differences in voice acting</li>
                  <li>Future of human-AI collaboration</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-200 mb-1">Learning Objectives</h4>
                <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                  <li>Practice discussing technical topics in English</li>
                  <li>Express opinions on controversial technology</li>
                  <li>Use industry-specific vocabulary</li>
                  <li>Develop persuasive speaking skills</li>
                </ul>
              </div>
            </div>
          </div>
        </CollapsibleSection>
      </div>

      {/* Footer Stats */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{data.iceBreakers.length} questions</span>
          <span>{data.vocabulary.length} vocabulary terms</span>
          <span>{data.tips.length} speaking tips</span>
          <span>{data.resources.length} resources</span>
        </div>
      </div>
    </div>
  );
}
