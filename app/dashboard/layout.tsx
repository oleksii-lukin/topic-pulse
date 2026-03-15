"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DashboardCircleIcon,
  Calendar01Icon,
  FlashIcon,
  Audit01Icon,
  UserIcon,
  CrownIcon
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
      className={`flex items-center gap-3 px-4 py-3 rounded-none transition-all ${active
        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/10"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
    >
      <HugeiconsIcon
        icon={icon}
        className={`size-5 ${active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"}`}
      />
      <span className="font-bold text-sm tracking-tight">{label}</span>
    </Link>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen bg-muted/30 overflow-hidden font-sans antialiased text-foreground">
      {/* Sidebar */}
      <aside className="w-72 bg-background border-r border-border flex flex-col p-6 sticky top-0 h-full">
        <div className="flex-1 space-y-2">
          <SidebarItem href="/dashboard" icon={DashboardCircleIcon} label="Dashboard" active={pathname === "/dashboard"} />
          <SidebarItem href="/pulses" icon={Calendar01Icon} label="Pulses" active={pathname === "/pulses"} />
          <SidebarItem href="/modifiers" icon={FlashIcon} label="Modifiers" active={pathname === "/modifiers"} />
          <SidebarItem href="/history" icon={Audit01Icon} label="History" active={pathname === "/history"} />
          <SidebarItem href="/profile" icon={UserIcon} label="Profile" active={pathname === "/profile"} />
        </div>

        <div className="mt-auto pt-6 border-t border-border">
          <div className="bg-foreground rounded-none p-6 text-background shadow-2xl relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-pointer">
            <div className="absolute -top-4 -right-4 w-20 h-20 bg-primary/20 rounded-none blur-2xl group-hover:bg-primary/40 transition-colors shadow-lg"></div>
            <div className="relative z-10 flex flex-col gap-3">
              <HugeiconsIcon icon={CrownIcon} className="size-6 text-primary" />
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-primary/70 mb-1">Pulse Pro</p>
                <p className="text-sm font-bold leading-snug">Get unlimited AI topics & custom rooms.</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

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
