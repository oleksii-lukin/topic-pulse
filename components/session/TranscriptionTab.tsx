'use client';

import { useEffect, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { VolumeUpIcon, VolumeLowIcon } from '@hugeicons/core-free-icons';

interface TranscriptionItem {
  id: string;
  name: string;
  time: string;
  text: string;
  color: string;
  isCurrentUser?: boolean;
  isTyping?: boolean;
}

interface TranscriptionTabProps {
  sessionId: string;
  isLive?: boolean;
}

export function TranscriptionTab({ sessionId, isLive = true }: TranscriptionTabProps) {
  const [transcription, setTranscription] = useState<TranscriptionItem[]>([
    {
      id: '1',
      name: 'Elena',
      time: '14:41:02',
      text: 'I think the issue is not about the technology itself, but the emotion. Can AI truly feel the sadness of a scene?',
      color: 'text-primary',
    },
    {
      id: '2',
      name: 'Yuki',
      time: '14:41:28',
      text: 'Exactly. Voice actors in Japan are like idols. Their fans care deeply about the human behind the voice, it\'s personal.',
      color: 'text-emerald-400',
    },
  ]);

  const [isCurrentUserSpeaking, setIsCurrentUserSpeaking] = useState(false);

  // Simulate live transcription updates
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      // Simulate new transcription items
      const mockItems: TranscriptionItem[] = [
        {
          id: Date.now().toString(),
          name: 'Alex',
          time: new Date().toLocaleTimeString('en-US', { hour12: false }),
          text: 'That\'s an interesting perspective on the emotional aspect.',
          color: 'text-blue-400',
        },
        {
          id: (Date.now() + 1).toString(),
          name: 'Maria',
          time: new Date().toLocaleTimeString('en-US', { hour12: false }),
          text: 'I agree, the human element is crucial in voice acting.',
          color: 'text-purple-400',
        },
      ];

      // Randomly add new items (30% chance every 5 seconds)
      if (Math.random() > 0.7) {
        const newItem = mockItems[Math.floor(Math.random() * mockItems.length)];
        setTranscription(prev => [...prev, newItem].slice(-10)); // Keep last 10 items
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isLive]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden min-h-0">
      {/* Header */}
      <div className="px-8 pt-4 pb-2 flex items-center justify-between flex-shrink-0">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
          Real-time Transcription
        </h3>
        <span className="flex items-center gap-1.5 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 border border-primary/20 rounded-none">
          <span className="w-1 h-1 rounded-none bg-primary animate-pulse" />
          {isLive ? 'LIVE' : 'PAUSED'}
        </span>
      </div>

      {/* Transcription Content */}
      <div className="flex-1 overflow-y-auto px-8 pb-4 space-y-6 scrollbar-hide">
        {transcription.map((item) => (
          <div
            key={item.id}
            className={`border-l-2 pl-4 mb-4 ${
              item.isCurrentUser
                ? 'border-slate-700 border-dashed'
                : item.color === 'text-primary'
                ? 'border-primary'
                : item.color === 'text-emerald-400'
                ? 'border-emerald-400'
                : item.color === 'text-blue-400'
                ? 'border-blue-400'
                : 'border-purple-400'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className={`text-[11px] font-bold uppercase tracking-widest ${item.color}`}>
                {item.name}
                {item.isCurrentUser && ' (You)'}
              </span>
              <span className="text-[10px] font-mono text-slate-500">{item.time}</span>
            </div>
            {item.isTyping ? (
              <div className="flex items-center gap-3 mb-1.5">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                  {item.name}
                </span>
                <div className="flex gap-1">
                  <span className="w-1 h-1 rounded-none bg-slate-500 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1 h-1 rounded-none bg-slate-500 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1 h-1 rounded-none bg-slate-500 animate-bounce" />
                </div>
              </div>
            ) : (
              <p className="text-[14px] text-slate-300 leading-relaxed font-medium">
                {item.text}
              </p>
            )}
          </div>
        ))}

        {/* Current user speaking indicator */}
        {isCurrentUserSpeaking && (
          <div className="border-l-2 border-slate-700 border-dashed pl-4">
            <div className="flex items-center gap-3 mb-1.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                Alex (You)
              </span>
              <div className="flex gap-1">
                <span className="w-1 h-1 rounded-none bg-slate-500 animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1 h-1 rounded-none bg-slate-500 animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1 h-1 rounded-none bg-slate-500 animate-bounce" />
              </div>
            </div>
            <p className="text-sm text-slate-500 italic">Listening for voice...</p>
          </div>
        )}

        {/* Empty state */}
        {transcription.length === 0 && !isCurrentUserSpeaking && (
          <div className="text-center py-8">
            <HugeiconsIcon icon={VolumeLowIcon} className="size-8 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">Waiting for transcription...</p>
            <p className="text-slate-600 text-xs mt-1">Start speaking to see live transcription</p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HugeiconsIcon icon={VolumeUpIcon} className="size-4 text-slate-400" />
            <span className="text-xs text-slate-400">
              {transcription.length} messages
            </span>
          </div>
          <button
            onClick={() => setIsCurrentUserSpeaking(!isCurrentUserSpeaking)}
            className="text-xs text-slate-400 hover:text-slate-300 transition-colors"
          >
            {isCurrentUserSpeaking ? 'Stop Speaking' : 'Start Speaking'}
          </button>
        </div>
      </div>
    </div>
  );
}
