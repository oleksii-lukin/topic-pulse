"use client";

import { use, useState } from "react";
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
import { MOCK_AVATAR_URL, MOCK_PARTICIPANTS } from "@/lib/constants";

const PARTICIPANTS = MOCK_PARTICIPANTS;

const TRANSCRIPTION = [
  { name: "Elena", time: "14:41:02", text: "I think the issue is not about the technology itself, but the emotion. Can AI truly feel the sadness of a scene?", color: "text-primary" },
  { name: "Yuki", time: "14:41:28", text: "Exactly. Voice actors in Japan are like idols. Their fans care deeply about the human behind the voice, it's personal.", color: "text-emerald-400" },
];

export default function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [showMissionCard, setShowMissionCard] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);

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
            <span className="text-sm font-mono text-slate-200">#{id}</span>
          </div>
        </div>

        <div className="flex-1 max-w-2xl px-16 hidden md:block">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <HugeiconsIcon icon={Timer01Icon} className="size-3 text-amber-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Session Mission Progress</span>
            </div>
            <span className="text-xs font-bold text-amber-500">12:45 / 30:00</span>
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
            {PARTICIPANTS.map((p, i) => (
              <div key={i} className="relative w-9 h-9 rounded-none border-2 border-slate-900 overflow-hidden ring-1 ring-white/10 hover:translate-y-[-2px] transition-transform cursor-pointer">
                <Image src={p.avatar} alt={p.name} fill className="object-cover" />
              </div>
            ))}
          </div>
          <Button
            variant="ghost"
            onClick={() => router.push(`/session/${id}/feedback`)}
            className="hidden sm:flex flex-row gap-2 px-4 py-2 bg-red-500/10 text-red-400 text-sm font-semibold hover:bg-red-500/20 transition-all border border-red-500/20"
          >
            <HugeiconsIcon icon={Logout01Icon} className="size-4" />
            End
          </Button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 p-8 relative flex flex-col">
          {/* Video Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5 h-full">
            {PARTICIPANTS.map((p, i) => (
              <div key={i} className="relative bg-slate-900 overflow-hidden border border-white/5 group shadow-2xl ring-1 ring-white/10">
                <Image
                  src={p.avatar}
                  alt={p.name}
                  fill
                  className={cn("object-cover transition-opacity", p.isSelf ? "opacity-90" : "opacity-100")}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5 flex items-center gap-3 bg-black/40 backdrop-blur-xl px-4 py-2 border border-white/10 text-white rounded-none">
                  <div className="relative flex items-center justify-center">
                    <div className={cn("w-2.5 h-2.5 rounded-none", p.micOn ? "bg-emerald-500" : "bg-red-500")} />
                    {p.micOn && <div className="absolute w-4 h-4 rounded-none bg-emerald-500/40 animate-ping" />}
                  </div>
                  <span className="text-sm font-semibold">{p.name}</span>
                  <span className="text-[10px] bg-primary/30 text-primary-foreground px-2 py-0.5 border border-primary/20 font-bold">
                    {p.level}
                  </span>
                </div>

                {!p.micOn && (
                  <div className="absolute top-5 right-5 p-2 bg-red-500/40 backdrop-blur-md border border-red-500/20">
                    <HugeiconsIcon icon={MicOff01Icon} className="size-4 text-white" />
                  </div>
                )}
                {p.micOn && !p.isSelf && (
                  <div className="absolute top-5 right-5 p-2 bg-black/40 backdrop-blur-md border border-white/10">
                    <HugeiconsIcon icon={Mic01Icon} className="size-4 text-white" />
                  </div>
                )}
              </div>
            ))}
          </div>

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
                      <span className="text-[10px] text-slate-400 font-mono">Topic: Technology</span>
                      <span className="text-[10px] text-slate-500">•</span>
                      <span className="text-[10px] text-pink-400 font-mono italic">Modifier: Anime Aesthetics</span>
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
                onClick={() => setMicOn(!micOn)}
                className={cn(
                  "w-12 h-12 transition-all flex items-center justify-center group active:scale-95",
                  micOn ? "bg-slate-800 hover:bg-slate-700" : "bg-red-500/20 text-red-500 hover:bg-red-500/30"
                )}
              >
                <HugeiconsIcon icon={micOn ? Mic01Icon : MicOff01Icon} className="size-5" />
              </button>
              <button
                onClick={() => setVideoOn(!videoOn)}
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

        {/* Sidebar */}
        <aside className="hidden lg:flex w-[420px] bg-slate-900/60 backdrop-blur-xl flex-col border-l border-white/5 z-20">
          <div className="p-8 border-b border-white/5">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 flex items-center justify-center border border-primary/20">
                  <HugeiconsIcon icon={Brain02Icon} className="size-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-bold text-lg tracking-tight">Topic Intelligence</h2>
                  <span className="text-[10px] text-primary font-bold uppercase tracking-widest">AI Assisted</span>
                </div>
              </div>
              <button className="text-slate-500 hover:text-white transition-colors">
                <HugeiconsIcon icon={MoreVerticalIcon} className="size-4" />
              </button>
            </div>
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Contextual Keywords</h3>
            <div className="flex flex-wrap gap-2">
              {["Deepfake Audio", "Synthesized", "Voice Acting", "Authenticity", "Copyright", "IP Rights", "Emotion Mapping", "Seiyuu Culture"].map((k, i) => (
                <span key={i} className="px-3.5 py-1.5 text-xs font-semibold text-primary-foreground/70 bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-all cursor-default">
                  {k}
                </span>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="px-8 pt-8 pb-4 flex items-center justify-between">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Real-time Transcription</h3>
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 border border-primary/20 rounded-none">
                <span className="w-1 h-1 rounded-none bg-primary animate-pulse" />
                LIVE
              </span>
            </div>
            <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-6 scrollbar-hide">
              {TRANSCRIPTION.map((t, i) => (
                <div key={i} className="border-l-2 border-primary pl-4 mb-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={cn("text-[11px] font-bold uppercase tracking-widest", t.color)}>{t.name}</span>
                    <span className="text-[10px] font-mono text-slate-500">{t.time}</span>
                  </div>
                  <p className="text-[14px] text-slate-300 leading-relaxed font-medium">
                    {t.text}
                  </p>
                </div>
              ))}
              <div className="border-l-2 border-slate-700 border-dashed pl-4">
                <div className="flex items-center gap-3 mb-1.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Alex (You)</span>
                  <div className="flex gap-1">
                    <span className="w-1 h-1 rounded-none bg-slate-500 animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1 h-1 rounded-none bg-slate-500 animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1 h-1 rounded-none bg-slate-500 animate-bounce" />
                  </div>
                </div>
                <p className="text-sm text-slate-500 italic">Listening for voice...</p>
              </div>
            </div>

            <div className="p-6 bg-primary/10 border-t border-primary/10 m-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-primary/20 flex shrink-0 items-center justify-center">
                  <HugeiconsIcon icon={Idea01Icon} className="size-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-bold text-primary-foreground/70 mb-1">Speaking Tip</p>
                  <p className="text-[12px] text-primary-foreground/50 leading-snug">
                    Try using the phrase <strong className="text-primary-foreground/80 font-semibold">&quot;From my perspective...&quot;</strong> to express your opinion more naturally.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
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
