'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon, ArrowUp01Icon, ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/button';
import { useSessionPersistence } from '@/hooks/useSessionPersistence';

interface OngoingSessionBannerProps {
  session?: {
    id: string;
    topic: string;
    participantCount: number;
    duration: number;
  };
}

export function OngoingSessionBanner({ session }: OngoingSessionBannerProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { joinSession, isLoading } = useSessionPersistence();
  const router = useRouter();

  if (!session) return null;

  const handleRejoin = async () => {
    const deviceId = generateDeviceId();
    await joinSession(session.id, deviceId);
    router.push(`/session/${session.id}`);
  };

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const generateDeviceId = () => {
    return `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div className="bg-primary text-primary-foreground border border-primary/20 shadow-2xl rounded-none overflow-hidden">
        {/* Header */}
        <div 
          className="px-4 py-3 flex items-center justify-between bg-primary/90 backdrop-blur-sm cursor-pointer"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-green-500 rounded-full animate-ping" />
              <div className="relative w-3 h-3 bg-green-500 rounded-full" />
            </div>
            <div>
              <p className="text-sm font-bold">Session Active</p>
              <p className="text-xs opacity-80">{formatDuration(session.duration)}</p>
            </div>
          </div>
          
          <HugeiconsIcon 
            icon={isCollapsed ? ArrowUp01Icon : ArrowDown01Icon}
            className="size-4 transition-transform duration-200" 
          />
        </div>

        {/* Content */}
        <div className={`transition-all duration-300 ease-in-out ${
          isCollapsed ? 'max-h-0 opacity-0' : 'max-h-48 opacity-100'
        } overflow-hidden`}>
          <div className="p-4 border-t border-primary/20">
            <div className="space-y-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-80">Topic</p>
                <p className="text-sm font-semibold">{session.topic}</p>
              </div>
              
              <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-80">Participants</p>
                <p className="text-sm">{session.participantCount} connected</p>
              </div>

              <Button
                onClick={handleRejoin}
                disabled={isLoading}
                className="w-full bg-background text-foreground hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-2">
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
                  )}
                  Rejoin Session
                </div>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
