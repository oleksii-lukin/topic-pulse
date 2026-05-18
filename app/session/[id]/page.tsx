"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  WaveIcon,
  Timer01Icon,
  Logout01Icon,
  Mic01Icon,
  MicOff01Icon,
  Video01Icon,
  CameraOff01Icon,
  AiGenerativeIcon,
  AiChat01Icon,
  Chat01Icon,
  AirplayLineIcon,
  Brain02Icon,
  MoreVerticalIcon,
  Idea01Icon,
  ArrowDown01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MOCK_AVATAR_URL } from "@/lib/constants";
import { useWebRTC } from "@/hooks/useWebRTC";
import { VideoGrid } from "@/components/VideoGrid";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { TopicIntelligenceSidebar } from "@/components/session/TopicIntelligenceSidebar";

export default function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [showMissionCard, setShowMissionCard] = useState(true);
  const [deviceId, setDeviceId] = useState('');
  const [ending, setEnding] = useState(false);

  const leaveSession = useMutation(api.sessions.leaveSession);

  const session = useQuery(api.sessions.getById, { id: id as Id<"sessions"> });
  const event = useQuery(
    api.events.getById,
    session ? { id: session.eventId as Id<"events"> } : "skip"
  );

  const participants = session?.participants ?? [];
  const currentUserId = session?._id ?? '';

  // WebRTC setup
  const {
    localStream,
    peers,
    isConnected,
    micOn,
    videoOn,
    toggleMicrophone,
    toggleCamera
  } = useWebRTC({
    sessionId: id,
    userId: 'current-user',
    deviceId
  });

  useEffect(() => {
    const deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setDeviceId(deviceId);
  }, []);

  if (!session) {
    return (
      <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950 text-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-lg font-bold">Loading session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-60 flex flex-col bg-slate-950 text-slate-50 font-sans overflow-hidden">
      {/* Header */}
      <header className="h-20 shrink-0 flex items-center justify-between px-8 bg-slate-900 border-b border-white/5 z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <HugeiconsIcon icon={WaveIcon} className="size-6 text-primary-foreground" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight block leading-none">Topic-Pulse</span>
              <span className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">Live Session</span>
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">ROOM ID</span>
            <span className="text-sm font-mono text-slate-200">#{session._id.slice(0, 8)}</span>
          </div>
        </div>

        <div className="flex-1 max-w-2xl px-16 hidden md:block">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <HugeiconsIcon icon={Timer01Icon} className="size-3 text-amber-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Session Mission Progress</span>
            </div>
            <span className="text-xs font-bold text-amber-500">12:45 / {session.duration}:00</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-linear-to-r from-primary to-primary/40 shadow-[0_0_10px_rgba(20,184,166,0.5)] transition-all duration-1000"
              style={{ width: "42%" }}
            />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex -space-x-2">
            {participants.map((p, i) => (
              <div key={p.userId} className="relative w-9 h-9 rounded-none border-2 border-slate-900 overflow-hidden ring-1 ring-white/10 hover:translate-y-[-2px] transition-transform cursor-pointer">
                <Image src={MOCK_AVATAR_URL} alt={`Participant ${i + 1}`} fill className="object-cover" />
              </div>
            ))}
          </div>
          <Button
            variant="ghost"
            onClick={async () => {
              setEnding(true);
              try {
                await leaveSession({ sessionId: id as Id<"sessions"> });
              } catch (err) {
                console.error("Failed to leave session:", err);
              }
              router.push(`/session/${id}/feedback`);
            }}
            disabled={ending}
            className="hidden sm:flex flex-row gap-2 px-4 py-2 bg-red-500/10 text-red-400 text-sm font-semibold hover:bg-red-500/20 transition-all border border-red-500/20"
          >
            <HugeiconsIcon icon={Logout01Icon} className="size-4" />
            {ending ? 'Leaving...' : 'Leave'}
          </Button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 p-8 relative flex flex-col">
          {/* Video Grid */}
          <VideoGrid
            localStream={localStream}
            peers={peers}
            participants={[
              {
                userId: 'current-user',
                name: 'You',
                isSelf: true,
                avatar: MOCK_AVATAR_URL,
                level: 'B2',
                micOn,
                videoOn,
              },
              ...participants.filter(p => p.userId !== currentUserId).map((p, index) => ({
                userId: p.userId,
                name: `Participant ${index + 1}`,
                isSelf: false,
                avatar: MOCK_AVATAR_URL,
                level: 'B1',
                micOn: true,
                videoOn: true,
              }))
            ]}
            currentUserId="current-user"
          />

          {/* Mission Card Overlay */}
          {showMissionCard && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[520px] bg-slate-900/85 backdrop-blur-2xl border border-primary/40 shadow-2xl p-8 z-30 animate-in zoom-in-95 duration-500">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-primary shadow-lg shadow-primary/30">
                    <HugeiconsIcon icon={AiGenerativeIcon} className="size-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h2 className="text-xs font-black text-primary uppercase tracking-[0.2em]">Active Mission</h2>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[10px] text-slate-400 font-mono">Topic: {session.mainTopicId}</span>
                      {session.modifierId && (
                        <>
                          <span className="text-[10px] text-slate-500">•</span>
                          <span className="text-[10px] text-pink-400 font-mono italic">Modifier: {session.modifierId}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="px-2.5 py-1 bg-primary/10 border border-primary/20">
                  <span className="text-[10px] font-bold text-primary-foreground">AI GENERATED</span>
                </div>
              </div>
              <div className="space-y-5">
                <h3 className="text-2xl font-bold leading-tight bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">
                  The ethics of AI-generated character voices in modern Japanese media.
                </h3>
                <p className="text-slate-300 text-[15px] leading-relaxed opacity-90">
                  If an AI could perfectly replicate your favorite voice actor, would that make the anime feel &quot;soulless&quot; or more &quot;advanced&quot;? Discuss the impact on the industry.
                </p>
                <div className="pt-6 flex items-center justify-between border-t border-white/10">
                  <div className="flex gap-2">
                    <span className="px-2.5 py-1 bg-slate-800/50 text-[10px] text-slate-400 font-semibold border border-white/5">#ETHICS</span>
                    <span className="px-2.5 py-1 bg-slate-800/50 text-[10px] text-slate-400 font-semibold border border-white/5">#INDUSTRY</span>
                  </div>
                  <button
                    onClick={() => setShowMissionCard(false)}
                    className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-white transition-colors group"
                  >
                    <HugeiconsIcon icon={ArrowDown01Icon} className="size-4 group-hover:translate-y-0.5 transition-transform" />
                    Minimize Card
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Control Bar */}
          <div className="mt-auto pt-8 flex items-center justify-center gap-5 z-40">
            <div className="flex items-center gap-3 bg-slate-900/60 backdrop-blur-2xl px-6 py-4 border border-white/10 shadow-2xl shadow-black/50">
              <button
                onClick={toggleMicrophone}
                className={cn(
                  "w-12 h-12 transition-all flex items-center justify-center group active:scale-95",
                  micOn ? "bg-slate-800 hover:bg-slate-700" : "bg-red-500/20 text-red-500 hover:bg-red-500/30"
                )}
              >
                <HugeiconsIcon icon={micOn ? Mic01Icon : MicOff01Icon} className="size-5" />
              </button>
              <button
                onClick={toggleCamera}
                className={cn(
                  "w-12 h-12 transition-all flex items-center justify-center group active:scale-95",
                  videoOn ? "bg-slate-800 hover:bg-slate-700" : "bg-red-500/20 text-red-500 hover:bg-red-500/30"
                )}
              >
                <HugeiconsIcon icon={videoOn ? Video01Icon : CameraOff01Icon} className="size-5" />
              </button>

              <div className="h-8 w-px bg-white/10 mx-2" />

              <Button className="flex items-center gap-3 px-8 py-6 bg-primary hover:bg-primary/90 transition-all font-bold text-sm shadow-xl shadow-primary/20 active:scale-95 rounded-none border-none text-primary-foreground">
                <HugeiconsIcon icon={AiChat01Icon} className="size-5" />
                VOTE FOR NEW TOPIC
              </Button>

              <div className="h-8 w-px bg-white/10 mx-2" />

              <button className="w-12 h-12 bg-slate-800 hover:bg-slate-700 transition-all flex items-center justify-center group active:scale-95">
                <HugeiconsIcon icon={Chat01Icon} className="size-5" />
              </button>
              <button className="w-12 h-12 bg-slate-800 hover:bg-slate-700 transition-all flex items-center justify-center group active:scale-95">
                <HugeiconsIcon icon={AirplayLineIcon} className="size-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Sidebar */}
        <TopicIntelligenceSidebar sessionId={id} />
      </main>

      {/* Dynamic Background */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 pointer-events-none overflow-hidden opacity-50">
        <div className="absolute top-[-10%] left-[-10%] w-240 h-240 bg-primary/10 rounded-none blur-[160px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-200 h-200 bg-primary/5 rounded-none blur-[140px]" />
      </div>

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
