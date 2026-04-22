'use client';

import { VideoStream } from './VideoStream';
import SimplePeer from 'simple-peer';

interface VideoGridProps {
  localStream?: MediaStream;
  peers: Map<string, SimplePeer.Instance>;
  participants: Array<{
    userId: string;
    name: string;
    avatar?: string;
    level?: string;
    micOn?: boolean;
    videoOn?: boolean;
  }>;
  currentUserId: string;
}

export function VideoGrid({ 
  localStream, 
  peers, 
  participants, 
  currentUserId 
}: VideoGridProps) {
  const totalParticipants = participants.length;
  
  // Determine grid layout based on participant count
  const getGridClasses = () => {
    switch (totalParticipants) {
      case 1:
        return 'grid-cols-1';
      case 2:
        return 'grid-cols-1 md:grid-cols-2';
      case 3:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
      case 4:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2';
      case 5:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
      default:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
    }
  };

  const getVideoSize = () => {
    switch (totalParticipants) {
      case 1:
        return 'aspect-video';
      case 2:
        return 'aspect-video';
      case 3:
        return 'aspect-video';
      case 4:
        return 'aspect-square';
      case 5:
        return 'aspect-video';
      default:
        return 'aspect-video';
    }
  };

  return (
    <div className={`grid ${getGridClasses()} gap-5 h-full`}>
      {participants.map((participant) => {
        const isSelf = participant.userId === currentUserId;
        const peer = peers.get(participant.userId);
        
        return (
          <div 
            key={participant.userId} 
            className={`relative ${getVideoSize()}`}
          >
            <VideoStream
              stream={isSelf ? localStream : undefined}
              peer={peer}
              name={participant.name}
              isSelf={isSelf}
              avatar={participant.avatar}
              level={participant.level}
              micOn={participant.micOn}
              videoOn={participant.videoOn}
            />
          </div>
        );
      })}
    </div>
  );
}
