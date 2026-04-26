'use client';

import Link from "next/link";
import { UserButton, Show, SignInButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Compass01Icon,
  UserCircleIcon,
  Calendar01Icon,
  WaveIcon,
  Search01Icon,
  Notification01Icon,
  Settings01Icon,
  ShieldKeyIcon,
  LockIcon,
} from "@hugeicons/core-free-icons";
import { api } from "@/convex/_generated/api";

export function Navbar() {
  const currentUser = useQuery(api.users.currentUser);

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-10 py-5 border-b bg-white/80 backdrop-blur-xl transition-all">
      <div className="flex items-center gap-12">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-primary flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <HugeiconsIcon icon={WaveIcon} className="size-6 text-primary-foreground" />
          </div>
          <span className="text-2xl font-black tracking-tighter text-foreground group-hover:text-primary transition-colors">
            Topic-Pulse
          </span>
        </Link>
        <Show when="signed-in">
          <div className="hidden md:flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2.5 text-sm font-bold text-muted-foreground hover:text-primary transition-all group">
              <HugeiconsIcon icon={Compass01Icon} className="size-4 group-hover:scale-110 transition-transform" />
              Dashboard
            </Link>
            <Link href="/timetable" className="flex items-center gap-2.5 text-sm font-bold text-muted-foreground hover:text-primary transition-all group">
              <HugeiconsIcon icon={Calendar01Icon} className="size-4 group-hover:scale-110 transition-transform" />
              Timetable
            </Link>
            <Link href="/profile" className="flex items-center gap-2.5 text-sm font-bold text-muted-foreground hover:text-primary transition-all group">
              <HugeiconsIcon icon={UserCircleIcon} className="size-4 group-hover:scale-110 transition-transform" />
              Profile
            </Link>
            {/* Role-based navigation */}
            {(currentUser?.role === 'moderator' || currentUser?.role === 'admin') && (
              <>
                <div className="h-6 w-px bg-border mx-2"></div>
                {currentUser?.role === 'moderator' || currentUser?.role === 'admin' && (
                  <Link href="/moderators/calendar" className="flex items-center gap-2.5 text-sm font-bold text-muted-foreground hover:text-primary transition-all group">
                    <HugeiconsIcon icon={ShieldKeyIcon} className="size-4 group-hover:scale-110 transition-transform" />
                    Moderator
                  </Link>
                )}
                {currentUser?.role === 'admin' && (
                  <Link href="/admin" className="flex items-center gap-2.5 text-sm font-bold text-muted-foreground hover:text-primary transition-all group">
                    <HugeiconsIcon icon={LockIcon} className="size-4 group-hover:scale-110 transition-transform" />
                    Admin
                  </Link>
                )}
              </>
            )}
          </div>
        </Show>
      </div>

      <Show when="signed-in">
        <div className="flex-1 max-w-xl mx-8 hidden lg:block">
          <div className="relative group">
            <HugeiconsIcon icon={Search01Icon} className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Search Pulses, buddies, or modifiers..."
              className="w-full bg-muted border border-border rounded-none py-2.5 pl-11 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/10 focus:bg-background focus:border-primary/20 transition-all outline-none"
            />
          </div>
        </div>
      </Show>

      <div className="flex items-center gap-6">
        <Show when="signed-in">
          <div className="hidden lg:flex flex-col items-end">
            <span className="text-[10px] font-black text-primary uppercase tracking-widest leading-none">Level 42</span>
            <span className="text-xs font-bold text-muted-foreground mt-1">12,450 XP</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
              <HugeiconsIcon icon={Notification01Icon} className="size-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive border-2 border-background shadow-sm"></span>
            </button>
            <button className="w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
              <HugeiconsIcon icon={Settings01Icon} className="size-5" />
            </button>
          </div>
          <div className="h-6 w-px bg-border mx-2 hidden sm:block"></div>
          <div className="w-11 h-11 overflow-hidden ring-2 ring-primary/5 shadow-sm border border-border">
            <UserButton />
          </div>
        </Show>
        <Show when="signed-out">
          <SignInButton mode="modal">
            <button className="text-sm font-black text-foreground border border-border px-6 py-2.5 hover:bg-muted transition-all cursor-pointer">
              Sign In
            </button>
          </SignInButton>
          <Link href="/sign-up">
            <button className="text-sm font-black text-primary-foreground bg-primary px-6 py-2.5 shadow-lg shadow-primary/10 hover:scale-105 active:scale-95 transition-all cursor-pointer">
              Join Now
            </button>
          </Link>
        </Show>
      </div>
    </nav >
  );
}
