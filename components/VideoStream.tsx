'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { SimplePeer } from 'simple-peer';
import { cn } from '@/lib/utils';

interface VideoStreamProps {
  stream?: MediaStream;
  peer?: SimplePeer.Instance;
  name: string;
  isSelf?: boolean;
  avatar?: string;
  level?: string;
  micOn?: boolean;
  videoOn?: boolean;
}

export function VideoStream({ 
  stream, 
  peer, 
  name, 
  isSelf = false, 
  avatar = '/placeholder-avatar.jpg',
  level = 'B2',
  micOn = true,
  videoOn = true
}: VideoStreamProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    if (peer && videoRef.current) {
      peer.on('stream', (remoteStream: MediaStream) => {
        videoRef.current!.srcObject = remoteStream;
      });
    }
  }, [peer]);

  return (
    <div className="relative bg-slate-900 overflow-hidden border border-white/5 group shadow-2xl ring-1 ring-white/10">
      {/* Video or Avatar */}
      {stream || peer ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isSelf}
          className={cn(
            "w-full h-full object-cover transition-opacity",
            !videoOn && "opacity-0"
          )}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-slate-800">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-slate-700 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-slate-300">
                {name.charAt(0).toUpperCase()}
              </span>
            </div>
            <p className="text-slate-400 text-sm">Connecting...</p>
          </div>
        </div>
      )}

      {/* Avatar overlay when video is off */}
      {!videoOn && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Image
            src={avatar}
            alt={name}
            width={200}
            height={200}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 via-transparent to-transparent" />

      {/* Bottom info bar */}
      <div className="absolute bottom-5 left-5 flex items-center gap-3 bg-black/40 backdrop-blur-xl px-4 py-2 border border-white/10 text-white rounded-none">
        {/* Mic indicator */}
        <div className="relative flex items-center justify-center">
          <div className={cn(
            "w-2.5 h-2.5 rounded-none",
            micOn ? "bg-emerald-500" : "bg-red-500"
          )} />
          {micOn && (
            <div className="absolute w-4 h-4 rounded-none bg-emerald-500/40 animate-ping" />
          )}
        </div>
        
        {/* Name and level */}
        <span className="text-sm font-semibold">{name}</span>
        <span className="text-[10px] bg-primary/30 text-primary-foreground px-2 py-0.5 border border-primary/20 font-bold">
          {level}
        </span>
      </div>

      {/* Mic status indicator */}
      {!micOn && (
        <div className="absolute top-5 right-5 p-2 bg-red-500/40 backdrop-blur-md border border-red-500/20">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </div>
      )}

      {/* Video status indicator */}
      {micOn && !isSelf && (
        <div className="absolute top-5 right-5 p-2 bg-black/40 backdrop-blur-md border border-white/10">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </div>
      )}
    </div>
  );
}
