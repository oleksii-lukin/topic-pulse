"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  WaveIcon,
  DashboardCircleIcon,
  Calendar01Icon,
  FlashIcon,
  Audit01Icon,
  UserIcon,
  CrownIcon,
  Search01Icon,
  Notification01Icon,
  Settings01Icon
} from "@hugeicons/core-free-icons";

interface SidebarItemProps {
  href: string;
  icon: any;
  label: string;
  active?: boolean;
}

function SidebarItem({ href, icon, label, active }: SidebarItemProps) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active
        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100 ring-1 ring-indigo-700/50"
        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
        }`}
    >
      <HugeiconsIcon
        icon={icon}
        className={`size-5 ${active ? "text-white" : "text-slate-400 group-hover:text-slate-600"}`}
      />
      <span className="font-bold text-sm tracking-tight">{label}</span>
    </Link>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans antialiased text-slate-900">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col p-6 sticky top-0 h-full">
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg shadow-lg shadow-indigo-100">
            <HugeiconsIcon icon={WaveIcon} className="size-5 text-white" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">Topic-Pulse</span>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem href="/dashboard" icon={DashboardCircleIcon} label="Dashboard" active={pathname === "/dashboard"} />
          <SidebarItem href="/pulses" icon={Calendar01Icon} label="Pulses" active={pathname === "/pulses"} />
          <SidebarItem href="/modifiers" icon={FlashIcon} label="Modifiers" active={pathname === "/modifiers"} />
          <SidebarItem href="/history" icon={Audit01Icon} label="History" active={pathname === "/history"} />
          <SidebarItem href="/profile" icon={UserIcon} label="Profile" active={pathname === "/profile"} />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-pointer">
            <div className="absolute -top-4 -right-4 w-20 h-20 bg-indigo-5050/20 rounded-full blur-2xl group-hover:bg-indigo-500/40 transition-colors"></div>
            <div className="relative z-10 flex flex-col gap-3">
              <HugeiconsIcon icon={CrownIcon} className="size-6 text-indigo-400" />
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-indigo-300 mb-1">Pulse Pro</p>
                <p className="text-sm font-bold leading-snug">Get unlimited AI topics & custom rooms.</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-10 sticky top-0 z-40">
          <div className="flex-1 max-w-xl">
            <div className="relative group">
              <HugeiconsIcon icon={Search01Icon} className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
              <input
                type="text"
                placeholder="Search Pulses, buddies, or modifiers..."
                className="w-full bg-slate-100 border-none rounded-2xl py-3 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-indigo-600/20 focus:bg-white transition-all outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-6 ml-10">
            <button className="relative w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors">
              <HugeiconsIcon icon={Notification01Icon} className="size-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            <button className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors">
              <HugeiconsIcon icon={Settings01Icon} className="size-5" />
            </button>
            <div className="h-8 w-px bg-slate-200"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 leading-none mb-1">Alex Rivers</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded leading-none">
                  Speaker
                </p>
              </div>
              <UserButton />
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
